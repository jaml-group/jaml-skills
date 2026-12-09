# SantolSortable — 子元素排序插件

[English](sortable.md)

使用 [`interact.sortable`](../Styles/interact.zh.md#interactsortable) 可重新排序直接子元素，或在具有相同分组（group）的容器之间拖放转移子元素。它可与 `animation.flipchild` 组合使用，以呈现布局过渡动画。

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["interact.sortable(placement:deferred)"],
    "components": [
        { "type": "label", "cap": "First" },
        { "type": "label", "cap": "Second" },
        { "type": "label", "cap": "Third" }
    ]
}
```

## 直接 API

<a id="direct-api"></a>

`new SantolSortable(target, option?)` 会立即附加排序能力。它必须独占容器的移动处理器；请勿在同一容器上再附加其他 Damson 移动处理器。为同一目标创建新的排序器会销毁其先前的控制器。调用 `destroy()` 可取消正在进行的拖拽并释放观察器与事件监听器。

`SortableOption` 使用与该样式相同的 `selector`、`group`、`placement`、`handle`、`avoid`、`overlap`、`scroll`、`scrollMargin`、`scrollSpeed` 和 `change` 选项。`change` 回调接收一个 `SortableChange` 对象，其中包含被移动的 `item`、`from` 和 `to` 容器、`oldIndex` 和 `newIndex`，以及变更后的 `fromItems` 和 `toItems` 数组。请在此回调中持久化数据变更；DOM 排序不会改写 JAML 数据。
