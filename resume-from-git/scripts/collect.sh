#!/usr/bin/env bash
# collect.sh — 采集指定作者在某目录下所有 git 仓库的提交数据，供生成简历项目总结
# 用法:
#   collect.sh --authors [root]      列出各仓库作者统计(用于识别目标作者及其邮箱别名)
#   collect.sh "<pattern>" [root]    采集匹配作者(git --author 的 ERE 模式,用 | 连接别名)的提交数据
set -uo pipefail

if [ "${1:-}" = "--authors" ]; then
  MODE_AUTHORS=1; PATTERN=""; ROOT="${2:-.}"
else
  MODE_AUTHORS=0; PATTERN="${1:-}"; ROOT="${2:-.}"
fi

if [ "$MODE_AUTHORS" = "0" ] && [ -z "$PATTERN" ]; then
  echo "ERROR: 需要作者匹配模式。用法: collect.sh \"<pattern>\" [root]  或  collect.sh --authors [root]" >&2
  exit 1
fi

# 找出所有 git 仓库(最多向下 4 层)
repos=$(find "$ROOT" -maxdepth 4 -name .git -type d 2>/dev/null | sed 's:/\.git$::' | sort)
if [ -z "$repos" ]; then echo "未在 $ROOT 下发现 git 仓库"; exit 0; fi

if [ "$MODE_AUTHORS" = "1" ]; then
  echo "###### 作者统计(识别目标作者与邮箱别名) ######"
  while IFS= read -r r; do
    [ -z "$r" ] && continue
    echo "===== ${r#./} ====="
    git -C "$r" shortlog -sne --all 2>/dev/null | head -15
    echo ""
  done <<< "$repos"
  exit 0
fi

echo "###### 采集模式 | 作者模式: $PATTERN | 根目录: $ROOT ######"
echo ""
while IFS= read -r r; do
  [ -z "$r" ] && continue
  dates=$(git -C "$r" log -E --author="$PATTERN" --all --date=short --pretty=format:"%ad" 2>/dev/null | sort)
  count=$(printf '%s\n' "$dates" | grep -c .)
  [ "$count" -eq 0 ] && continue
  first=$(printf '%s\n' "$dates" | head -1)
  last=$(printf '%s\n' "$dates" | tail -1)
  echo "==================== ${r#./} ===================="
  echo "[提交] 数量:$count  首次:$first  末次:$last"

  echo "[技术栈]"
  if [ -f "$r/package.json" ]; then
    node -e "const path=require('path');const p=require(path.resolve('$r','package.json'));console.log('  前端(package.json) name:',p.name||'-');console.log('  deps:',Object.keys({...(p.dependencies||{}),...(p.devDependencies||{})}).join(', '))" 2>/dev/null \
      || grep -E '"(name|vue|react|axios|element|vite|webpack|typescript)"' "$r/package.json" 2>/dev/null | head -12 | sed 's/^/  /'
  fi
  [ -f "$r/requirements.txt" ] && echo "  python(requirements.txt): $(tr '\n' ' ' < "$r/requirements.txt" | head -c 300)"
  [ -f "$r/pyproject.toml" ]   && echo "  python(pyproject.toml) 存在"
  [ -f "$r/go.mod" ]           && echo "  go.mod: $(grep -E '^(module|go|\t)' "$r/go.mod" 2>/dev/null | head -8 | tr '\n' ' ')"
  [ -f "$r/pom.xml" ]          && echo "  java(pom.xml) 存在"
  [ -f "$r/build.gradle" ]     && echo "  java/kotlin(build.gradle) 存在"
  [ -f "$r/Cargo.toml" ]       && echo "  rust(Cargo.toml) 存在"
  [ -f "$r/composer.json" ]    && echo "  php(composer.json) 存在"

  echo "[feat 类提交(去重,体现新建功能)]"
  git -C "$r" log -E --author="$PATTERN" --all --pretty=format:"%s" 2>/dev/null \
    | sed 's/^[[:space:]]*//' \
    | grep -iE '^(feat|✨|新增|增加|实现|init|🎉)' \
    | sort -u | head -50 | sed 's/^/  - /'

  echo "[高频提交主题(体现持续迭代的模块)]"
  git -C "$r" log -E --author="$PATTERN" --all --pretty=format:"%s" 2>/dev/null \
    | sed 's/^[[:space:]]*//' \
    | grep -vE '(Merge|merge|合并|冲突|解决|^补充|^更新$|^修改$|^测试$|^\.|^$)' \
    | sort | uniq -c | sort -rn | head -30 | sed 's/^/  /'
  echo ""
done <<< "$repos"
