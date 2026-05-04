import { _decorator, Component, Node, find, instantiate, Prefab, Label, Tween, Vec3, UIOpacity } from 'cc';
import { AlertCtrl } from '../../Game/UIControllers/AlertCtrl';
import { ToastCtrl } from '../../Game/UIControllers/ToastCtrl';
import { ResMgr } from './ResMgr';

export class UIMgr extends Component {

  public static Instance: UIMgr = null;

  private canvas: Node = null;
  private uiMap = {}

  onLoad(): void {
    if (UIMgr.Instance === null) {
      UIMgr.Instance = this;
    }
    else {
      this.destroy();
      return;
    }

    // 挂我们的UI视图的一个根节点;
    this.canvas = find("Canvas") as Node;

    // 特殊的挂载点, 如：弹窗对话框
    // end 
  }

  /**
   * 显示一个UI到我们的视图上面
   * @param viewName 
   * @param parent 
   * @returns 
   */
  public showUIView(viewName: string, parent?: Node): any {
    // 实例化UI视图出来; 
    // var uiPrefab = ResMgr.Instance.getAsset("GUI", "UIPrefabs/" + viewName);
    var uiPrefab = ResMgr.Instance.getAsset("GUI", viewName);
    if (!uiPrefab) {
      console.log("cannot find ui Prefab: ", viewName);
      return;
    }

    var uiView: Node = instantiate(uiPrefab) as Node;
    parent = (!parent) ? this.canvas : parent;
    parent.addChild(uiView);

    // 往根节点上挂下UI视图脚本;
    let com = uiView.addComponent(uiPrefab.data.name + "Ctrl");
    this.uiMap[uiPrefab.data.name] = uiView
    return com
  }

  /**
   * 移除UI显示
   * @param viewName 
   */
  public removeUI(viewName: string) {
    if (this.uiMap[viewName]) {
      // this.uiMap[viewName].removeFromParent()
      this.uiMap[viewName].destroy()
      this.uiMap[viewName] = null
      delete this.uiMap[viewName]
    }
  }

  /**
   * 移除所有UI显示
   */
  public clearAll() {
    for (let key in this.uiMap) {
      let item: Node = this.uiMap[key]
      if (item) {
        // item.removeFromParent()
        item.destroy()
        this.uiMap[key] = null
        delete this.uiMap[key]
      }
    }
  }

  /**
   * 显示资源加载页面
   * @param uiPrefab 
   * @param parent 
   */
  public showUILoading(uiPrefab: Prefab, parent?: Node) {

    var uiView: Node = instantiate(uiPrefab) as Node;
    parent = (!parent) ? this.canvas : parent;
    parent.addChild(uiView);

    // 往根节点上挂下UI视图脚本;
    uiView.addComponent(uiPrefab.data.name + 'Ctrl');
    this.uiMap[uiPrefab.data.name] = uiView
  }

  /**
   * 显示toast
   * @param msg 
   */
  public showToast(msg: string) {
    ResMgr.Instance.preloadAsset('GUI', 'Toast', Prefab, (res: any) => {
      var uiView: Node = instantiate(res);
      this.canvas.addChild(uiView);
      let com: ToastCtrl = uiView.addComponent(ToastCtrl)
      com.setMsg(msg)
    })
  }

  /**
   * 显示提示
   * @param msg
   */
  public showAlert(msg: string, sureCb: any = null) {
    ResMgr.Instance.preloadAsset('GUI', 'Alert', Prefab, (res: any) => {
      var uiView: Node = instantiate(res);
      this.canvas.addChild(uiView);
      let com: AlertCtrl = uiView.addComponent(AlertCtrl);
      com.showAlert(msg, 0, sureCb)
    })
  }
  // 显示确定框
  public showConfirm(msg: string, sureCb: any = null, cancelCb: any = null) {
    ResMgr.Instance.preloadAsset('GUI', 'Alert', Prefab, (res: any) => {
      var uiView: Node = instantiate(res);
      this.canvas.addChild(uiView);
      let com: AlertCtrl = uiView.addComponent(AlertCtrl);
      com.showConfirm(msg, 1, sureCb, cancelCb)
    })
  }

  /**
   * 显示单个资源加载提示
   * @param msg 
   */
  public showLoadTip(msg: string = '') {
    this.showUIView('LoadTip')
    if (msg) {
      let ctrl = this.uiMap['LoadTip'].getComponent('LoadTipCtrl')
      ctrl.setMsg(msg)
    }
  }
  // 移除加载提示
  public hideLoadTip() {
    this.removeUI('LoadTip')
  }
}

