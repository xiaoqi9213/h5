
import { _decorator, Component, Node, view, UITransform } from 'cc';
import { EventMgr } from '../Managers/EventMgr';

export class Utils {

  // 屏幕适配
  public static fitScreen() {
    // 屏幕分辨率
    let canvasSize = view.getVisibleSizeInPixel()
    // 适配宽
    if (canvasSize.height / canvasSize.width > 1.7778) {
      // 设置适配策略 2-showAll 3-适配高 4-适配宽 
      view.setResolutionPolicy(4)
    }
    // 适配高
    else {
      // 设置适配策略 2-showAll 3-适配高 4-适配宽 
      view.setResolutionPolicy(3)
    }
    EventMgr.Instance.emit('screenChange', {})
  }
  
  // 背景图片适配
  public static fitBg(bgNode: Node) {
    // 屏幕分辨率
    let canvasSize = view.getFrameSize()
    let bgSize = bgNode.getComponent(UITransform).contentSize

    // 适配宽
    if (canvasSize.height / canvasSize.width > 1.7778) {
      // 适配背景图片
      let scale = canvasSize.height / canvasSize.width * 1080 / bgSize.height
      if (canvasSize.height / canvasSize.width > bgSize.height / bgSize.width) {
        bgNode.setScale(scale, scale)
      }
      else {
        bgNode.setScale(1, 1)
      }
    }
    // 适配高
    else {
      let scale = canvasSize.width / canvasSize.height * 1920 / bgSize.width
      if (canvasSize.height / canvasSize.width < bgSize.height / bgSize.width) {
        bgNode.setScale(scale, scale)
      }
      else {
        bgNode.setScale(1, 1)
      }
    }
  }
}

