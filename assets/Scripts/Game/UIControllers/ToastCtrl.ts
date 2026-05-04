import { _decorator, Component, Node, Label, Color, tween, Vec3, Sprite } from 'cc';
import { UICtrl } from '../../Framework/Managers/UICtrl';
const { ccclass, property } = _decorator;

@ccclass('ToastCtrl')
export class ToastCtrl extends UICtrl {

  onLoad(): void {
    super.onLoad();

    tween()
      .delay(1.2)
      .target(this.view['Node'])
      .by(0.5, { position: new Vec3(0, 200, 0) }, { easing: 'smooth' })
      .call((target: Node) => {
        target.destroy()
      })
      .start()

    let sprite: Sprite = this.view['Node'].getComponent(Sprite);
    let bindTarget: BindTarget = new BindTarget();
    bindTarget.color = Color.BLACK;
    tween(bindTarget)
      .delay(1.2)
      .to(0.5, { color: new Color(0, 0, 0, 0) }, {
        onUpdate(tar: BindTarget) {
          // 设置精灵的为 BindTarget 内的颜色
          sprite.color = tar.color;
        }
      })
      .start()
  }

  public setMsg(msg: string) {
    this.view['Node/Label'].getComponent(Label).string = msg
  }
}

class BindTarget {
  color: Color
}
