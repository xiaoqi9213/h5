import { _decorator, Component, Node, Label, Tween, Vec3 } from 'cc';
import APP from '../../Framework/Managers/APP';
import { SoundMgr } from '../../Framework/Managers/SoundMgr';
import { UICtrl } from "./../../Framework/Managers/UICtrl";

const { ccclass, property } = _decorator;
@ccclass('AlertCtrl')
export class AlertCtrl extends UICtrl {

  private sureCb: any = null;
  private cancelCb: any = null;
  // 0-alert 1-confirm
  private type: number = 0

  onLoad(): void {
    super.onLoad();

    this.view['dialog'].setScale(0, 0, 0)
    new Tween(this.view['dialog'])
      .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
      .start();

    // 点击取消按钮
    this.addButtonListener('dialog/btns/cancel_btn', this, () => {
      APP.SoundMgr.playSound()
      this.node.destroy()
      if (this.cancelCb) {
        this.cancelCb()
      }
    })
    // 点击确定按钮
    this.addButtonListener('dialog/btns/sure_btn', this, () => {
      APP.SoundMgr.playSound()
      this.node.destroy()
      this.sureCb && this.sureCb()
    })
    /* this.addButtonListener('mark', this, () => {
      this.node.destroy()
    }) */
    this.addButtonListener('dialog/close', this, () => {
      APP.SoundMgr.playSound()
      if (this.type == 0) {
        this.sureCb && this.sureCb()
      }
      else if (this.type == 1) {
        this.cancelCb && this.cancelCb()
      }
      this.node.destroy()
    })
  }

  public init(msg: string) {
    this.view['panel/msg'].getComponent(Label).string = msg
  }

  // 显示提示框
  public showAlert(msg: string, type: number, sureCb: any = null) {
    this.type = type
    this.sureCb = sureCb;
    this.view['dialog/msg'].getComponent(Label).string = msg
    this.view['dialog/btns/sure_btn'].active = true
  }
  // 显示确定框
  public showConfirm(msg: string, type: number, sureCb: any = null, cancelCb: any) {
    this.type = type
    this.sureCb = sureCb
    this.cancelCb = cancelCb
    this.view['dialog/msg'].getComponent(Label).string = msg
    this.view['dialog/btns/cancel_btn'].active = true
    this.view['dialog/btns/sure_btn'].active = true
  }
}
