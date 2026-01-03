#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { database } from './database.js';

// 创建 MCP 服务器实例
const server = new Server(
  {
    name: 'simple-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// 注册工具列表处理器
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'query_database',
        description: '查询本地数据库中的数据。可以按字段查询，支持部分匹配。',
        inputSchema: {
          type: 'object',
          properties: {
            field: {
              type: 'string',
              description: '要查询的字段名（如：id, name, age, department, position）',
              enum: ['id', 'name', 'age', 'department', 'position'],
            },
            value: {
              type: 'string',
              description: '要查询的字段值（支持部分匹配）',
            },
            limit: {
              type: 'number',
              description: '返回结果的最大数量（默认：10）',
              default: 10,
            },
          },
          required: ['field', 'value'],
        },
      },
      {
        name: 'get_all_data',
        description: '获取数据库中的所有数据',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: '返回结果的最大数量（默认：50）',
              default: 50,
            },
          },
        },
      },
      {
        name: 'get_statistics',
        description: '获取数据库统计信息（总记录数、按部门分组等）',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

// 注册工具调用处理器
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'query_database': {
        const { field, value, limit = 10 } = args || {};
        
        if (!field || !value) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  error: '缺少必需参数：field 和 value',
                }, null, 2),
              },
            ],
          };
        }

        const results = database.query(field, value, limit);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  count: results.length,
                  results: results,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'get_all_data': {
        const { limit = 50 } = args || {};
        const allData = database.getAll(limit);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  count: allData.length,
                  total: database.getTotalCount(),
                  data: allData,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'get_statistics': {
        const stats = database.getStatistics();
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(stats, null, 2),
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                error: `未知的工具: ${name}`,
              }),
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: error.message,
          }),
        },
      ],
      isError: true,
    };
  }
});

// 注册资源列表处理器
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'guide://usage',
        name: '使用指南',
        description: 'MCP 服务器使用指南和快速入门',
        mimeType: 'text/markdown',
      },
      {
        uri: 'guide://database-schema',
        name: '数据库结构',
        description: '数据库字段说明和数据结构',
        mimeType: 'text/markdown',
      },
      {
        uri: 'guide://query-examples',
        name: '查询示例',
        description: '常用查询示例和最佳实践',
        mimeType: 'text/markdown',
      },
      {
        uri: 'guide://quick-reference',
        name: '快速参考',
        description: '工具和资源的快速参考手册',
        mimeType: 'text/markdown',
      },
    ],
  };
});

// 注册资源读取处理器
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  const resources = {
    'guide://usage': {
      contents: [
        {
          uri: 'guide://usage',
          mimeType: 'text/markdown',
          text: `# MCP 服务器使用指南

## 欢迎使用 Simple MCP Server

这是一个简单的 MCP (Model Context Protocol) 服务器示例，提供了本地数据库查询功能。

## 快速开始

### 1. 可用工具

本服务器提供以下三个工具：

- **query_database**: 按字段查询数据库
- **get_all_data**: 获取所有数据
- **get_statistics**: 获取统计信息

### 2. 基本查询

最简单的查询方式是直接描述你的需求：

\`\`\`
查询技术部的所有员工
\`\`\`

\`\`\`
查找名字包含"张"的员工
\`\`\`

\`\`\`
获取数据库统计信息
\`\`\`

### 3. 查询技巧

- **按部门查询**: 使用 "技术" 或 "技术部" 都可以匹配
- **按姓名查询**: 支持部分匹配，如 "张" 可以找到 "张三"
- **按 ID 查询**: 使用精确匹配，如查询 id 为 1 的记录
- **限制结果**: 可以设置 limit 参数限制返回数量

### 4. 获取帮助

查看其他资源获取更多信息：
- 数据库结构说明
- 查询示例
- 快速参考手册

## 常见问题

**Q: 如何查询特定部门的员工？**
A: 使用 query_database 工具，field 设为 "department"，value 设为部门名称（如 "技术部"）。

**Q: 如何获取所有数据？**
A: 使用 get_all_data 工具，可以设置 limit 参数限制返回数量。

**Q: 如何查看数据库统计？**
A: 使用 get_statistics 工具，无需参数。

## 下一步

- 查看 "数据库结构" 了解可用字段
- 查看 "查询示例" 学习更多用法
- 查看 "快速参考" 获取工具参数说明
`,
        },
      ],
    },
    'guide://database-schema': {
      contents: [
        {
          uri: 'guide://database-schema',
          mimeType: 'text/markdown',
          text: `# 数据库结构说明

## 数据模型

数据库存储员工信息，每条记录包含以下字段：

### 字段列表

| 字段名 | 类型 | 说明 | 可查询 |
|--------|------|------|--------|
| id | number | 唯一标识符 | ✅ |
| name | string | 员工姓名 | ✅ |
| age | number | 年龄 | ✅ |
| department | string | 所属部门 | ✅ |
| position | string | 职位 | ✅ |
| email | string | 邮箱地址 | ❌ |

### 字段说明

#### id
- **类型**: 数字
- **查询方式**: 精确匹配
- **示例**: 查询 id 为 1 的记录

#### name
- **类型**: 字符串
- **查询方式**: 部分匹配（不区分大小写）
- **示例**: "张" 可以匹配 "张三"

#### age
- **类型**: 数字
- **查询方式**: 部分匹配（转换为字符串）
- **示例**: "2" 可以匹配 25, 28, 29 等

#### department
- **类型**: 字符串
- **查询方式**: 部分匹配（不区分大小写）
- **示例**: "技术" 可以匹配 "技术部"

#### position
- **类型**: 字符串
- **查询方式**: 部分匹配（不区分大小写）
- **示例**: "工程师" 可以匹配 "高级工程师"、"初级工程师" 等

## 示例数据

数据库预置了 8 条员工记录：

- **技术部**: 4 人（高级工程师、初级工程师、架构师、中级工程师）
- **产品部**: 2 人（产品经理、产品助理）
- **市场部**: 1 人（市场总监）
- **人事部**: 1 人（人事经理）

## 查询规则

1. **id 字段**: 使用精确匹配，支持数字和字符串格式
2. **其他字段**: 使用部分匹配，不区分大小写
3. **limit 参数**: 限制返回结果数量，默认 10 条

## 注意事项

- email 字段目前不支持查询
- 所有字符串查询都是不区分大小写的
- id 查询必须精确匹配
`,
        },
      ],
    },
    'guide://query-examples': {
      contents: [
        {
          uri: 'guide://query-examples',
          mimeType: 'text/markdown',
          text: `# 查询示例

## 常用查询场景

### 1. 按部门查询

**查询技术部的所有员工**
\`\`\`json
{
  "field": "department",
  "value": "技术部"
}
\`\`\`

或者使用部分匹配：
\`\`\`json
{
  "field": "department",
  "value": "技术"
}
\`\`\`

### 2. 按姓名查询

**查找名字包含"张"的员工**
\`\`\`json
{
  "field": "name",
  "value": "张"
}
\`\`\`

**查找名字包含"五"的员工**
\`\`\`json
{
  "field": "name",
  "value": "五"
}
\`\`\`

### 3. 按 ID 查询

**查询 id 为 1 的员工**
\`\`\`json
{
  "field": "id",
  "value": "1"
}
\`\`\`

注意：id 查询使用精确匹配。

### 4. 按职位查询

**查找所有工程师**
\`\`\`json
{
  "field": "position",
  "value": "工程师"
}
\`\`\`

**查找架构师**
\`\`\`json
{
  "field": "position",
  "value": "架构师"
}
\`\`\`

### 5. 限制返回数量

**只返回前 3 条结果**
\`\`\`json
{
  "field": "department",
  "value": "技术部",
  "limit": 3
}
\`\`\`

### 6. 获取所有数据

**获取所有员工（限制 20 条）**
\`\`\`json
{
  "limit": 20
}
\`\`\`

### 7. 获取统计信息

**获取数据库统计**
\`\`\`json
{}
\`\`\`

返回结果包括：
- 总记录数
- 按部门分组统计
- 按职位分组统计
- 年龄范围（最小值、最大值、平均值）

## 自然语言查询示例

在实际使用中，你可以直接用自然语言描述需求：

- "查询技术部的所有员工"
- "查找名字包含张的员工"
- "获取所有员工的统计信息"
- "查询 id 为 1 的数据"
- "找出所有工程师"
- "显示产品部的员工"

## 最佳实践

1. **使用部分匹配**: 对于字符串字段，使用关键词而不是完整值
2. **设置合理的 limit**: 避免返回过多数据
3. **先查询再统计**: 先用 query_database 查看数据，再用 get_statistics 了解整体情况
4. **组合查询**: 可以多次调用工具来获取不同角度的数据

## 错误处理

如果查询失败，工具会返回错误信息：
- 缺少必需参数
- 字段不存在
- 其他错误

请根据错误信息调整查询参数。
`,
        },
      ],
    },
    'guide://quick-reference': {
      contents: [
        {
          uri: 'guide://quick-reference',
          mimeType: 'text/markdown',
          text: `# 快速参考手册

## 工具列表

### 1. query_database

**功能**: 按字段查询数据库

**参数**:
- \`field\` (必需): 字段名，可选值：\`id\`, \`name\`, \`age\`, \`department\`, \`position\`
- \`value\` (必需): 字段值（支持部分匹配，id 除外）
- \`limit\` (可选): 返回结果数量，默认 10

**示例**:
\`\`\`json
{
  "field": "department",
  "value": "技术部",
  "limit": 10
}
\`\`\`

---

### 2. get_all_data

**功能**: 获取所有数据

**参数**:
- \`limit\` (可选): 返回结果数量，默认 50

**示例**:
\`\`\`json
{
  "limit": 20
}
\`\`\`

---

### 3. get_statistics

**功能**: 获取数据库统计信息

**参数**: 无

**示例**:
\`\`\`json
{}
\`\`\`

**返回内容**:
- \`total\`: 总记录数
- \`byDepartment\`: 按部门分组统计
- \`byPosition\`: 按职位分组统计
- \`ageRange\`: 年龄范围（min, max, average）

---

## 资源列表

### guide://usage
使用指南和快速入门

### guide://database-schema
数据库结构说明

### guide://query-examples
查询示例和最佳实践

### guide://quick-reference
本快速参考手册

---

## 字段查询规则

| 字段 | 匹配方式 | 示例 |
|------|---------|------|
| id | 精确匹配 | "1" → id=1 |
| name | 部分匹配 | "张" → 匹配所有包含"张"的姓名 |
| age | 部分匹配 | "2" → 匹配 25, 28, 29 等 |
| department | 部分匹配 | "技术" → 匹配"技术部" |
| position | 部分匹配 | "工程师" → 匹配所有包含"工程师"的职位 |

---

## 常用查询模式

### 按部门查询
\`\`\`
查询 [部门名] 的所有员工
\`\`\`

### 按姓名查询
\`\`\`
查找名字包含 [关键词] 的员工
\`\`\`

### 按职位查询
\`\`\`
找出所有 [职位关键词]
\`\`\`

### 获取统计
\`\`\`
获取数据库统计信息
\`\`\`

---

## 提示

- 所有字符串查询都不区分大小写
- id 查询必须精确匹配
- 使用 limit 参数可以控制返回结果数量
- 查看其他资源获取更多详细信息
`,
        },
      ],
    },
  };

  const resource = resources[uri];
  if (!resource) {
    return {
      contents: [
        {
          uri,
          mimeType: 'text/plain',
          text: `资源未找到: ${uri}`,
        },
      ],
      isError: true,
    };
  }

  return resource;
});

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP 服务器已启动，等待连接...');
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});

