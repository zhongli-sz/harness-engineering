# context/project/ — 服务级知识（最高频演进层）

> 每个项目/模块/服务的私有知识：架构、API、SOP、踩坑经验。

## 目录约定

```
context/project/
└─ {project-name}/
   ├─ INDEX.md                       # 项目入口
   ├─ {module-name}/
   │   ├─ INDEX.md                   # 模块入口
   │   ├─ architecture.md            # 架构概览
   │   ├─ sop/                       # 标准操作规程
   │   ├─ experience/                # Self-Refinement 沉淀的踩坑经验
   │   └─ {service-name}/
   │       ├─ INDEX.md
   │       ├─ api.md
   │       └─ error-codes.md
```

## 当前项目

- [demo-project/](./demo-project/) — 演示项目

## 写入约定

- 通过 `/knowledge:extract-experience` 或 `self-refinement` Skill 自动沉淀
- 手动新增也可，但建议走 `/knowledge:generate-sop` 模板化
- 每条 experience 文件命名：`{YYYY-MM-DD}-{slug}.md`
