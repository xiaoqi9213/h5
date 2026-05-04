import { _decorator, Component, Node, Button } from 'cc';

/**
 * 页面控制类的基类
 */
export class UICtrl extends Component {

  // 路径--->节点; this.view["路径"] --->获得节点;
  protected view: any = {}

  private loadAllNodeInView(root: any, path: string) {
    for (let i = 0; i < root.children.length; i++) {
      this.view[path + root.children[i].name] = root.children[i];
      this.loadAllNodeInView(root.children[i], path + root.children[i].name + "/");
    }
  }

  onLoad(): void {
    // 遍历它下面所有的孩子，然后将所有的节点路径---》节点对象生成到view表里面;
    this.loadAllNodeInView(this.node, "");
    // console.log(this.view);
  }

  // 按钮事件
  public addButtonListener(viewName: string, caller: any, func: any) {
    var viewNode = this.view[viewName];
    if (!viewNode) {
      return;
    }

    var button = viewNode.getComponent(Button);
    if (!button) {
      return;
    }

    viewNode.on("click", func, caller);
  }

  // 其他UI事件, ....
}


