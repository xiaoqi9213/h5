import { _decorator, Component, Node, Vec3, tween, Toggle, ToggleComponent, Slider, Label, Prefab } from 'cc';
import APP from '../../Framework/Managers/APP';
import { UICtrl } from '../../Framework/Managers/UICtrl';
const { ccclass, property } = _decorator;

@ccclass('SetUICtrl')
export class SetUICtrl extends UICtrl {

  private slider: Node = null;

  onLoad(): void {
    super.onLoad();
    // 打开缓动
    this.view['panel'].setScale(0, 0, 0)
    tween(this.view['panel'])
      .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
      .start()
    // 回显音乐开关值
    this.view['panel/panel_bg_7/toggle1'].getComponent(Toggle).isChecked = APP.SoundMgr.getMusicMute()
    // 回显音效开关值
    this.view['panel/panel_bg_7/toggle2'].getComponent(Toggle).isChecked = APP.SoundMgr.getSoundsMute()
    // 滑块
    let valueStr: string = localStorage.getItem("FISH_GAME_FIT_TOP")
    let value: number = 0
    if (valueStr) {
      value = parseInt(valueStr)
    }
    this.slider = this.view['panel/panel_bg_7/Slider']
    // 滑块进度
    this.slider.getComponent(Slider).progress = value / 30;
    // 数字
    this.slider.getChildByName('num').getComponent(Label).string = `${value}`
    this.initToggle()
    this.addOnClick()
  }

  // 显示切换账号按钮
  public showExitBtn() {
    this.view['panel/btn'].active = true
  }

  private addOnClick() {
    // 关闭
    this.addButtonListener('panel/close_btn', this, () => {
      APP.SoundMgr.playSound()
      this.node.destroy()
    })
    // 音乐开关
    this.addButtonListener('panel/panel_bg_7/toggle1', this, (toggle: ToggleComponent) => {
      APP.SoundMgr.playSound()
      APP.SoundMgr.setMusicMute(!toggle.isChecked)
      if (toggle.isChecked) {
        toggle.node.getChildByPath('switch_close/switch_bar').active = false
      }
      else {
        toggle.node.getChildByPath('switch_close/switch_bar').active = true
      }
    })
    // 音效开关
    this.addButtonListener('panel/panel_bg_7/toggle2', this, (toggle: ToggleComponent) => {
      APP.SoundMgr.playSound()
      APP.SoundMgr.setSoundsMute(!toggle.isChecked)
      if (toggle.isChecked) {
        toggle.node.getChildByPath('switch_close/switch_bar').active = false
      }
      else {
        toggle.node.getChildByPath('switch_close/switch_bar').active = true
      }
    })
    // 表情开关
    this.addButtonListener('panel/panel_bg_7/toggle3', this, (toggle: ToggleComponent) => {
      APP.SoundMgr.playSound()
      if (toggle.isChecked) {
        toggle.node.getChildByPath('switch_close/switch_bar').active = false
      }
      else {
        toggle.node.getChildByPath('switch_close/switch_bar').active = true
      }
    })
    //  特效开关
    this.addButtonListener('panel/panel_bg_7/toggle4', this, (toggle: ToggleComponent) => {
      APP.SoundMgr.playSound()
      if (toggle.isChecked) {
        toggle.node.getChildByPath('switch_close/switch_bar').active = false
      }
      else {
        toggle.node.getChildByPath('switch_close/switch_bar').active = true
      }
    }),
    // 滑块滑动事件
    this.slider.on('slide', (slider: Slider) => {
      let progressNum = Math.round(slider.progress * 30)
      let progress = progressNum / 30
      // 滑块进度
      slider.progress = progress
      let value = progressNum
      localStorage.setItem("FISH_GAME_FIT_TOP", `${value}`)
      // 数字赋值
      this.slider.getChildByName('num').getComponent(Label).string = `${value}`
      // emit事件
      APP.EventMgr.emit('fit_top', { value })
    }, this)
    // 切换账号
    this.addButtonListener('panel/btn', this, () => {
      APP.SoundMgr.playSound()
      globalThis.pinus.notify('auth.authHandler.loginOut', {})
      // 清除本地缓存Token
      // localStorage.removeItem("FISH_TOKEN");
      APP.ResMgr.preloadAsset('GUI', 'LoginUI', Prefab, (res: any) => {
        APP.UIMgr.clearAll()
        APP.UIMgr.showUIView('LoginUI')
      })
    })
  }

  private initToggle() {
    for (let i: number = 1; i <= 4; i++) {
      let node: Node = this.view[`panel/panel_bg_7/toggle${i}`]
      let value: boolean = node.getComponent(Toggle).isChecked
      if (value) {
        node.getChildByPath('switch_close/switch_bar').active = false
      }
      else {
        node.getChildByPath('switch_close/switch_bar').active = true
      }
    }
  }
}
