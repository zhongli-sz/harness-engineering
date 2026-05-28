---
description: 列出当前 Active Team 下所有服务，按 module 分组。
argument-hint: [--all|--team <name>|--module <name>]
allowed-tools: Read, Bash
---

# /service:list

读 `.service-matrix/dependencies.yaml`，按当前 Active Team 过滤（除非 `--all`）：

```
== module: campaign ==
  couponcenter   {business-repo}/campaign/couponcenter    [idl_required]

== module: vip ==
  vipapi         {business-repo}/vipapi                   [idl_required]
  vipworker      {business-repo}/vipworker
  usercenter     {business-repo}/common/usercenter        [idl_required]
  paycore        {business-repo}/common/paycore           [idl_required]

== module: assetcard ==
  assetcardmallcgi  {business-repo}/assetcard/mall/assetcardmallcgi  [idl_required]
```
