import { _decorator } from 'cc';
const { ccclass } = _decorator;

import { UICtrl } from "./../../Framework/Managers/UICtrl";
import { EventMgr } from '../../Framework/Managers/EventMgr';
import { Utils } from '../../Framework/Utils/Utils';

@ccclass('UILoadingCtrl')
export class UILoadingCtrl extends UICtrl {

  private fitBg() {

  }

  onLoad(): void {
    super.onLoad();
    // 背景图片适配
    Utils.fitBg(this.view['bg'])
    EventMgr.Instance.addEventListener('screenChange', this, this.fitBg)

    // 隐藏进度条
    this.view['bottom/ProgressBar'].active = false
    // 隐藏百分比文字
    this.view['bottom/Loaded'].active = false

    // 监听-资源加载进度
    EventMgr.Instance.addEventListener('loadProgress', this, this.onProgress)
  }

  private onProgress(data: any) {
    // 同步更新HTML进度条
    if ((window as any).updateHtmlProgress) {
      (window as any).updateHtmlProgress(30 + (data.now / data.total) * 70)
    }
  }

  // 组件销毁时一定记得注销事件监听
  onDestroy() {
    // 注销监听-资源加载进度
    EventMgr.Instance.removeListenner('loadProgress', this, this.onProgress)
  }
}
