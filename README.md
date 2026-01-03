# 简单的 MCP 服务器示例

这是一个使用 Node.js 创建的简单 MCP (Model Context Protocol) 服务器示例，演示了如何创建和使用 MCP 服务。

## 功能特性

- ✅ 本地内存数据库（包含员工信息示例数据）
- ✅ 支持按字段查询数据
- ✅ 支持获取所有数据
- ✅ 支持获取统计信息
- ✅ 提供资源（Resources）功能，包含使用指南和文档
- ✅ 完整的 MCP 协议实现

## 项目结构

```
.
├── package.json      # 项目配置和依赖
├── server.js         # MCP 服务器主文件
├── database.js       # 本地数据库模块
└── README.md         # 使用指南（本文件）
```

## 安装步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 验证安装

确保已安装 Node.js (版本 18 或更高)：

```bash
node --version
```

## 使用方法

### 方法一：在 Cursor 中使用

1. **配置 MCP 服务器**

   在 Cursor 的设置中，找到 MCP 服务器配置（通常在 `.cursor/config.json` 或设置界面），添加以下配置：

   ```json
   {
     "mcpServers": {
       "simple-mcp-server": {
         "command": "node",
         "args": ["/Users/chengyu/Documents/learn_pro/test_ai_agent/server.js"]
       }
     }
   }
   ```

   > 注意：请将路径替换为你的实际项目路径

2. **重启 Cursor**

   重启 Cursor 以使配置生效。

3. **使用工具和资源**

   在 Cursor 的聊天界面中，你可以：
   
   **使用工具**：
   - `query_database`: 查询数据库
   - `get_all_data`: 获取所有数据
   - `get_statistics`: 获取统计信息
   
   **查看资源**（使用指南和文档）：
   - `guide://usage`: 使用指南
   - `guide://database-schema`: 数据库结构说明
   - `guide://query-examples`: 查询示例
   - `guide://quick-reference`: 快速参考手册

### 方法二：直接运行服务器（测试）

```bash
npm start
```

服务器将通过标准输入/输出（stdio）进行通信。

## 可用资源说明

服务器提供了以下资源（Resources），包含详细的使用指南和文档：

### 1. guide://usage - 使用指南
包含快速入门、基本查询方法、查询技巧和常见问题解答。

### 2. guide://database-schema - 数据库结构
详细说明数据库字段、数据类型、查询方式和示例数据。

### 3. guide://query-examples - 查询示例
提供各种查询场景的示例代码和自然语言查询示例。

### 4. guide://quick-reference - 快速参考
工具和资源的快速参考手册，包含参数说明和常用查询模式。

## 可用工具说明

### 1. query_database - 查询数据库

按指定字段和值查询数据，支持部分匹配。

**参数：**
- `field` (必需): 要查询的字段名，可选值：`name`, `age`, `department`, `position`
- `value` (必需): 要查询的字段值（支持部分匹配）
- `limit` (可选): 返回结果的最大数量，默认 10

**示例：**
```json
{
  "field": "department",
  "value": "技术",
  "limit": 5
}
```

### 2. get_all_data - 获取所有数据

获取数据库中的所有数据。

**参数：**
- `limit` (可选): 返回结果的最大数量，默认 50

**示例：**
```json
{
  "limit": 20
}
```

### 3. get_statistics - 获取统计信息

获取数据库的统计信息，包括：
- 总记录数
- 按部门分组统计
- 按职位分组统计
- 年龄范围（最小值、最大值、平均值）

**参数：** 无

**示例：**
```json
{}
```

## 数据库结构

示例数据库包含以下字段的员工信息：

- `id`: 唯一标识符
- `name`: 姓名
- `age`: 年龄
- `department`: 部门
- `position`: 职位
- `email`: 邮箱

## 示例数据

数据库预置了 8 条员工记录，分布在以下部门：
- 技术部：4 人
- 产品部：2 人
- 市场部：1 人
- 人事部：1 人

## 使用示例

### 在 Cursor 中查询

你可以直接在聊天中这样使用：

```
查询技术部的所有员工
```

或者：

```
获取所有员工的统计信息
```

或者：

```
查找名字包含"张"的员工
```

### 查看使用指南

你可以请求查看资源来获取帮助：

```
查看使用指南
```

或者：

```
显示数据库结构说明
```

或者：

```
给我看查询示例
```

## 扩展开发

### 添加新工具

在 `server.js` 的 `ListToolsRequestSchema` 处理器中添加新工具定义，然后在 `CallToolRequestSchema` 处理器中实现对应的逻辑。

### 修改数据库

编辑 `database.js` 文件，可以：
- 修改示例数据
- 添加新的查询方法
- 实现数据持久化（如保存到 JSON 文件）

### 添加数据持久化

如果需要将数据保存到文件，可以：

1. 使用 `fs` 模块读写 JSON 文件
2. 使用轻量级数据库如 `nedb` 或 `lowdb`
3. 使用 SQLite 数据库

## 故障排除

### 服务器无法启动

- 检查 Node.js 版本是否 >= 18
- 确认已安装所有依赖：`npm install`
- 检查文件路径是否正确

### 工具调用失败

- 检查参数格式是否正确
- 查看服务器日志输出（通过 stderr）
- 确认工具名称拼写正确

### Cursor 无法连接

- 检查 MCP 配置路径是否正确
- 确认服务器文件有执行权限
- 重启 Cursor 应用

## 参考资料

- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP SDK GitHub](https://github.com/modelcontextprotocol/sdk)

## 许可证

MIT

