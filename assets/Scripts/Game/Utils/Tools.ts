
import { _decorator, Component, Node } from 'cc';
import GameData from './GameData';

export default class Tools {

  /**
   * 格式化名称
   * @param name 
   * @param len 
   * @returns 
   */
  public static formatName(name: string, len: number = 6): string {
    var resetStr: string = ""
    if (name.length <= len) {
      resetStr = name
    } else {
      resetStr = name.slice(0, len - 1) + '...'
    }
    return resetStr
  }

  /**
   * 格式化欢乐豆显示
   * @param bean 
   * @returns 
   */
  public static formatBean(bean: any): string {
    // 非数字
    if (isNaN(bean)) {
      return '0'
    }
    let res: string = ''
    if (bean < 100000000) {
      res = Math.floor(bean / 10000 * 10) / 10 + '万'
    }
    else {
      res = Math.floor(bean / 100000000 * 10) / 10 + '亿'
    }
    return res
  }

  // 设置分享 type 0-大厅 1-房间
  public static initJSSDK(title: string, desc: string, link: string) {
    let config = GameData.jssdkConfig
    let wx: any = globalThis.wx
    wx.config({
      debug: false,
      appId: config.appId,
      timestamp: config.timestamp,
      nonceStr: config.nonceStr,
      signature: config.signature,
      jsApiList: ['hideAllNonBaseMenuItem', 'showMenuItems', 'onMenuShareAppMessage']
    })
    wx.ready(() => {
      // 隐藏所有非基础按钮接口
      wx.hideAllNonBaseMenuItem('')
      // 批量显示功能按钮接口
      wx.showMenuItems({
        // 分享给朋友
        menuList: ['menuItem:share:appMessage']
      })
      // 分享给朋友
      wx.onMenuShareAppMessage({
        title: title,
        desc: desc,
        link: link,
        imgUrl: GameData.shareImgUrl
      })
    })
  }

  // 格式化时间
  public static formatDate(fmt: string, date: any): string {
    const opt = {
      "Y+": date.getFullYear().toString(),
      "m+": (date.getMonth() + 1).toString(),
      "d+": date.getDate().toString(),
      "H+": date.getHours().toString(),
      "M+": date.getMinutes().toString(),
      "S+": date.getSeconds().toString()
    }
    let ret: any;
    for (let k in opt) {
      ret = new RegExp("(" + k + ")").exec(fmt);
      if (ret) {
        fmt = fmt.replace(ret[1], (ret[1].length == 1) ? (opt[k]) : (opt[k].padStart(ret[1].length, "0")))
      }
    }
    return fmt
  }
}
