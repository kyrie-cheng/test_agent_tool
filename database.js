// 本地内存数据库
class SimpleDatabase {
  constructor() {
    // 初始化示例数据
    this.data = [
      {
        id: 1,
        name: '张三',
        age: 28,
        department: '技术部',
        position: '高级工程师',
        email: 'zhangsan@example.com',
      },
      {
        id: 2,
        name: '李四',
        age: 32,
        department: '产品部',
        position: '产品经理',
        email: 'lisi@example.com',
      },
      {
        id: 3,
        name: '王五',
        age: 25,
        department: '技术部',
        position: '初级工程师',
        email: 'wangwu@example.com',
      },
      {
        id: 4,
        name: '赵六',
        age: 35,
        department: '市场部',
        position: '市场总监',
        email: 'zhaoliu@example.com',
      },
      {
        id: 5,
        name: '钱七',
        age: 29,
        department: '技术部',
        position: '架构师',
        email: 'qianqi@example.com',
      },
      {
        id: 6,
        name: '孙八',
        age: 27,
        department: '产品部',
        position: '产品助理',
        email: 'sunba@example.com',
      },
      {
        id: 7,
        name: '周九',
        age: 31,
        department: '人事部',
        position: '人事经理',
        email: 'zhoujiu@example.com',
      },
      {
        id: 8,
        name: '吴十',
        age: 26,
        department: '技术部',
        position: '中级工程师',
        email: 'wushi@example.com',
      },
    ];
  }

  // 查询数据
  query(field, value, limit = 10) {
    if (!this.data[0].hasOwnProperty(field)) {
      return [];
    }

    const results = this.data.filter((item) => {
      // 对于 id 字段，使用精确匹配
      if (field === 'id') {
        return item[field] === Number(value) || item[field] === String(value);
      }
      // 对于其他字段，使用部分匹配（不区分大小写）
      const fieldValue = String(item[field]).toLowerCase();
      const searchValue = String(value).toLowerCase();
      return fieldValue.includes(searchValue);
    });

    return results.slice(0, limit);
  }

  // 获取所有数据
  getAll(limit = 50) {
    return this.data.slice(0, limit);
  }

  // 获取总记录数
  getTotalCount() {
    return this.data.length;
  }

  // 获取统计信息
  getStatistics() {
    const stats = {
      total: this.data.length,
      byDepartment: {},
      byPosition: {},
      ageRange: {
        min: Math.min(...this.data.map((d) => d.age)),
        max: Math.max(...this.data.map((d) => d.age)),
        average: Math.round(
          this.data.reduce((sum, d) => sum + d.age, 0) / this.data.length
        ),
      },
    };

    // 按部门统计
    this.data.forEach((item) => {
      stats.byDepartment[item.department] =
        (stats.byDepartment[item.department] || 0) + 1;
    });

    // 按职位统计
    this.data.forEach((item) => {
      stats.byPosition[item.position] =
        (stats.byPosition[item.position] || 0) + 1;
    });

    return stats;
  }
}

// 导出单例实例
export const database = new SimpleDatabase();

