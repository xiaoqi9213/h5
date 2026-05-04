import { _decorator, Component, Node, tween, Vec3, Quat, Label } from 'cc';
import { UICtrl } from '../../Framework/Managers/UICtrl';
const { ccclass, property } = _decorator;

@ccclass('LoadTipCtrl')
export class LoadTipCtrl extends UICtrl {

  onLoad(): void {
    super.onLoad();
  }

  start() {
    let node = this.view['bg/load']

    /* tween(node)
      .to(1, { eulerAngles: new Vec3(0, 0, -360) })
      .call(() => {
        console.log(node.eulerAngles);
        console.log(123);
        if (node.eulerAngles.z <= -360) {
          node.eulerAngles = new Vec3(node.eulerAngles.x, node.eulerAngles.y, 0)
        }
      })
      .repeat(3)
      .start() */
    let embedTween = tween(node)
      .set({ eulerAngles: new Vec3(0, 0, 0) })
      .to(2, { eulerAngles: new Vec3(0, 0, -360) }, { easing: 'linear' })

    tween(node)
      .to(2, { eulerAngles: new Vec3(0, 0, -360) }, { easing: 'linear' })
      .repeat(20, embedTween)
      // .repeatForever(embedTween)
      .start()
  }

  public setMsg(msg: string) {
    this.view['bg/Label'].getComponent(Label).string = msg;
  }
}
