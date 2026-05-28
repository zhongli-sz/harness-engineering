SHELL := /usr/bin/env bash
.DEFAULT_GOAL := help

NODE := node
NPM := npm

.PHONY: help install lint lint-matrix lint-knowledge render render-claude render-gemini render-codex render-continue render-cursor verify clean active-team

help:  ## 显示可用命令
	@awk 'BEGIN {FS = ":.*##"; printf "\n用法:\n  make \033[36m<target>\033[0m\n\n命令:\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install:  ## 安装 npm 依赖
	$(NPM) install

lint: lint-matrix lint-knowledge  ## 跑所有 lint

lint-matrix:  ## 校验 .service-matrix/dependencies.yaml
	$(NODE) scripts/validate-service-matrix.js

lint-knowledge:  ## 校验占位符词典 + 孤儿文件
	bash scripts/lint-knowledge.sh

render:  ## 渲染所有运行时镜像（.claude/.gemini/.codex/.continue/.cursor）
	bash scripts/install.sh

render-claude:  ## 仅渲染 Claude Code
	bash scripts/install.sh claude

render-gemini:  ## 仅渲染 Gemini CLI
	bash scripts/install.sh gemini

render-codex:  ## 仅渲染 Codex CLI
	bash scripts/install.sh codex

render-continue:  ## 仅渲染 Continue
	bash scripts/install.sh continue

render-cursor:  ## 仅渲染 Cursor
	bash scripts/install.sh cursor

active-team:  ## 打印当前 Active Team 解析结果
	bash scripts/active-team.sh

verify: lint render  ## 跑全套 verification（lint + render）
	@echo ""
	@echo "✓ 全套 verification 通过"

clean:  ## 清理生成产物（gitignored 镜像）
	rm -rf .claude .gemini .codex .continue .cursor node_modules
	@echo "✓ 已清理镜像目录与 node_modules"
