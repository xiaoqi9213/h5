import { _decorator, Component, Node, view, UITransform, Vec3, Tween, EditBox, Toggle, Label, Button } from 'cc';
import APP from '../../Framework/Managers/APP';
import { EventMgr } from '../../Framework/Managers/EventMgr';
import { SoundMgr } from '../../Framework/Managers/SoundMgr';
import { UIMgr } from '../../Framework/Managers/UIMgr';
import { Utils } from '../../Framework/Utils/Utils';
import { GameApp } from '../GameApp';
import GameData from '../Utils/GameData';
const { ccclass, property } = _decorator;

import { UICtrl } from "./../../Framework/Managers/UICtrl";

@ccclass('LoginUICtrl')
export class LoginUICtrl extends UICtrl {

  // 打开协议的来源 0-点击文字 1-微信 2-手机
  private openTreatyType: number = 0;
  // 倒计时节点
  private countdown: Node = null;
  onLoad(): void {
    super.onLoad();

    // 背景图片适配
    Utils.fitBg(this.view['bg'])
    EventMgr.Instance.addEventListener('screenChange', this, this.fitBg)
    this.countdown = this.view['login_panel/dialog_bg1/code_group/countdown']

    this.addButtonListener('login_panel/dialog_bg1/close_btn', this, this.closePanel)
    // 点击登录按钮
    this.addButtonListener('login_panel/dialog_bg1/login_panel_btn', this, this.phoneLoginExe)
    this.addButtonListener('login_panel/dialog_bg1/code/getCode', this, this.getCode)
    // 点击微信登录
    this.addButtonListener('btns/wechat_login_btn', this, this.wechatLogin)
    // 点击手机号登录按钮
    this.addButtonListener('btns/phone_login_btn', this, this.phoneLogin)
    // 点击打开协议文字
    this.addButtonListener('btns/treaty_title', this, this.onClickTreatyText)
    // 关闭协议
    this.addButtonListener('treaty_panel/panel/close_btn', this, this.closeTreatyPanel)
    // 同意协议
    this.addButtonListener('treaty_panel/panel/agree_btn', this, this.agreeTreaty)

    // 获取验证码
    this.addButtonListener('login_panel/dialog_bg1/code_group/get_code', this, this.getCode)
    // 给checkbox添加点击音效
    this.addButtonListener('btns/Toggle', this, () => {
      SoundMgr.Instance.playSound()
    })

    // 监听事件
    this.addEventListener()
  }

  private fitBg() {
    Utils.fitBg(this.view['bg'])
  }

  // 点击打开协议文字
  private onClickTreatyText() {
    SoundMgr.Instance.playSound()
    this.openTreatyPanel()
  }

  // 打开协议
  private openTreatyPanel() {
    this.view['treaty_panel'].active = true
    this.view['treaty_panel/panel'].setScale(0, 0, 0)
    new Tween(this.view['treaty_panel/panel'])
      .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
      .start();
  }
  // 关闭协议
  private closeTreatyPanel() {
    SoundMgr.Instance.playSound()
    this.view['treaty_panel'].active = false
  }
  // 同意协议
  private agreeTreaty() {
    SoundMgr.Instance.playSound()
    // 选中checkbox
    this.view['btns/Toggle'].getComponent(Toggle).isChecked = true
    // 关闭协议弹框
    this.view['treaty_panel'].active = false

    // 执行微信登录
    if (this.openTreatyType == 1) {
      this.wechatLoginExe()
    }
    // 打开手机号登录弹窗
    else if (this.openTreatyType == 2) {
      this.openLoginPanel()
    }
  }

  // 微信登录
  private wechatLogin() {
    SoundMgr.Instance.playSound()
    if (!this.view['btns/Toggle'].getComponent(Toggle).isChecked) {
      this.openTreatyType = 1
      // 打开协议弹窗
      this.openTreatyPanel()
      return;
    }
    this.wechatLoginExe()
  }
  // 执行微信登录逻辑
  private wechatLoginExe() {
    // 清除 URL 中旧的 code 和 state，避免重复携带导致解析错误
    let cleanUrl = window.location.origin + window.location.pathname
    let redirectUri: string = encodeURIComponent(cleanUrl)
    let url: string = `https://vk9.wx-apinet.cn/api.php?appid=wxeb84f3752ba1fa5c&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_userinfo&state=STATE#wechat_redirect`
    window.location.href = url
  }

  // 点击手机号登录按钮
  private phoneLogin() {
    SoundMgr.Instance.playSound()
    if (!this.view['btns/Toggle'].getComponent(Toggle).isChecked) {
      this.openTreatyType = 2
      // 打开协议弹窗
      this.openTreatyPanel()
      return;
    }
    this.openLoginPanel()
  }
  // 打开手机号登录弹窗
  private openLoginPanel() {
    this.view['login_panel'].active = true
    this.view['login_panel/dialog_bg1'].setScale(0, 0, 0)
    new Tween(this.view['login_panel/dialog_bg1'])
      .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
      .start();
  }
  // 执行手机号登录逻辑
  private phoneLoginExe() {
    SoundMgr.Instance.playSound()
    let phone: string = this.view['login_panel/dialog_bg1/phone_group/phone_input'].getComponent(EditBox).string
    let code: string = this.view['login_panel/dialog_bg1/code_group/code_input'].getComponent(EditBox).string
    if (!phone || !/^[1][0-9]{10}$/.test(phone)) {
      UIMgr.Instance.showToast('请输入有效手机号')
      return;
    }
    if (!code || !/^[0-9]{6}$/.test(code)) {
      UIMgr.Instance.showToast('请输入有效验证码')
      return;
    }
    // 发起请求
    globalThis.pinus.request('auth.authHandler.loginByPhone', { phone, code }, (data: any) => {
      if (data.code == 200) {
        // 移除倒计时
        clearInterval(this.intervalId)
      }
      data.way = 2
      GameApp.Instance.loginResult(data)
    })
  }

  // 关闭手机号登录panel
  private closePanel() {
    SoundMgr.Instance.playSound()
    this.view['login_panel'].active = false
  }
  // 获取验证码
  private times: number = 60;
  private intervalId: any = null;
  private countdownNode: Node = null;
  private countdownLabel: Label = null;
  private getCode() {
    SoundMgr.Instance.playSound()
    // 禁用btn
    // this.view['login_panel/dialog_bg1/code_group/get_code'].getComponent(Button).interactable = false
    let phone: string = this.view['login_panel/dialog_bg1/phone_group/phone_input'].getComponent(EditBox).string
    if (!phone || !/^[1][0-9]{10}$/.test(phone)) {
      UIMgr.Instance.showToast('请输入有效手机号')
      return;
    }
    // 发起请求
    globalThis.pinus.request('auth.authHandler.getCode', { phone }, (data: any) => {
      // 启动按钮
      // this.view['login_panel/dialog_bg1/code_group/get_code'].getComponent(Button).interactable = true
      if (data.status == 200) {
        // 开发环境：后端返回了验证码，自动填充到输入框
        if (data.verifyCode) {
          this.view['login_panel/dialog_bg1/code_group/code_input'].getComponent(EditBox).string = data.verifyCode
        }
        // 隐藏按钮
        this.view['login_panel/dialog_bg1/code_group/get_code'].active = false
        // 显示倒计时
        this.times = 60
        this.countdownNode = this.view['login_panel/dialog_bg1/code_group/countdown']
        this.countdownLabel = this.countdownNode.getComponent(Label)
        this.countdownLabel.string = this.times + ''
        this.countdownNode.active = true
        this.intervalId = setInterval(() => {
          if (this.times == 1) {
            clearInterval(this.intervalId)
            this.view['login_panel/dialog_bg1/code_group/get_code'].active = true
            this.countdownNode.active = false
          }
          this.times--
          this.countdownLabel.string = this.times + ''
        }, 1000)
      }
      else {
        APP.UIMgr.showToast(data.err)
      }
    })
  }

  // 监听网络事件
  private addEventListener() {
    // 验证码
    // APP.EventMgr.addEventListener(Cmd[1002], this, this.onGetCodeRes)
    // 手机号登录
    // APP.EventMgr.addEventListener(Cmd[1004], this, this.onLoginByPhoneRes)
  }
  // 移除事件监听
  private removeEventListener() {
    APP.EventMgr.removeListenner('screenChange', this, this.fitBg)
    // APP.EventMgr.removeListenner(Cmd[1002], this, this.onGetCodeRes)
    // APP.EventMgr.removeListenner(Cmd[1004], this, this.onLoginByPhoneRes)
  }

  onDestroy() {
    this.removeEventListener()
  }
}
