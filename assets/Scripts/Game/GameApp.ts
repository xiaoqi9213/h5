import { _decorator, Component, Node, AudioClip, AudioSource, Prefab, math, view } from 'cc';
import APP from '../Framework/Managers/APP';
import { EventMgr } from '../Framework/Managers/EventMgr';
import { UIMgr } from '../Framework/Managers/UIMgr';
import { Utils } from '../Framework/Utils/Utils';
import { GameLanch } from '../GameLanch';
import GameData from './Utils/GameData';

export class GameApp extends Component {

  public static Instance: GameApp = null;

  start() {
    // 屏幕适配
    // Utils.fitScreen()
    // view.setResizeCallback(Utils.fitScreen)
  }

  onLoad(): void {
    // 单例
    if (GameApp.Instance === null) {
      GameApp.Instance = this;
    }
    else {
      this.destroy();
      return;
    }
    this.addEventListener()
  }
  // 监听网络消息
  private addEventListener() {
    // 重复登录
    globalThis.pinus.on('onKick', (data: any) => {
      // 清除本地缓存Token
      localStorage.removeItem("FISH_TOKEN");
      APP.UIMgr.showAlert('您的账号在其它设备上登录，请注意保护账户安全！', () => {
        globalThis.wx.closeWindow()
      })
    })
    /* globalThis.pinus.on('close', function(data) {
      console.log('连接断开', data);
    })
    globalThis.pinus.on('heartbeat timeout', function(data) {
      console.log('心跳超时', data);
    }) */
  }
  // 微信登录返回code
  private code: string = ''
  // 游戏逻辑入口
  public enterGame(): void {
    // 等会我给你提供思路，你来这里写一下逻辑
    // 隐藏首屏加载中提示
    let load = document.getElementById('loadShade')
    if (load) load.remove()

    // 显示资源加载页面
    UIMgr.Instance.showUILoading(GameLanch.Instance.UILoading)
    // 获取url参数
    var searchParams = new URLSearchParams(window.location.search.substring(1))
    let code = searchParams.get('code')
    let roomId = searchParams.get('roomId')
    console.log('[DEBUG] enterGame search:', window.location.search, 'code:', code, 'roomId:', roomId)
    if (code) {
      this.code = code
      console.log('[DEBUG] 获取到微信 code:', this.code)
    }
    if (roomId) {
      GameData.shareRoomId = roomId
    }
    // 待加载资源
    let resPkg: any = {}
    // 进入房间
    if (roomId) {
      resPkg = {
        'Sounds': AudioClip,
        'Musics': [
          {
            typeAsset: AudioClip,
            urls: ['bg_room']
          }
        ],
        'GUI': [
          {
            typeAsset: Prefab,
            urls: ['LoginUI', 'LoadTip', 'RoomUI']
          }
        ]
      }
    }
    // 进入大厅
    else {
      resPkg = {
        'Sounds': [
          {
            typeAsset: AudioClip,
            urls: ['click']
          }
        ],
        'Musics': [
          {
            typeAsset: AudioClip,
            urls: ['bg_hall']
          }
        ],
        'GUI': [
          {
            typeAsset: Prefab,
            urls: ['LoginUI', 'LoadTip', 'HallUI', 'CreateRoomUI']
          }
        ]
      }
    }
    // 加载资源
    APP.ResMgr.preloadResPkg(resPkg, (now: any, total: any) => {
      EventMgr.Instance.emit('loadProgress', { now, total });
    }, () => {
      this.loadResDone()
    })
  }

  // 资源加载完成
  public loadResDone(): void {
    console.log('[DEBUG] loadResDone, this.code:', this.code)
    // 微信登录回调后进入,通过code执行登录
    if (this.code) {
      console.log('[DEBUG] 准备发送 loginByWx 请求, code:', this.code)
      globalThis.pinus.request('auth.authHandler.loginByWx', {
        code: this.code
      }, (data: any) => {
        console.log('[DEBUG] loginByWx 返回:', data)
        data.way = 1
        this.loginResult(data)
      })
    }
    // 非微信登录回调
    else {
      // 获取已缓存token
      let token: string = localStorage.getItem("FISH_TOKEN")
      // 执行自动登录
      if (token) {
        globalThis.pinus.request('auth.authHandler.loginByToken', {
          token
        }, (data: any) => {
          data.way = 3
          this.loginResult(data)
        })
      }
      else {
        // 显示登录页
        APP.UIMgr.showUIView('LoginUI')
      }
    }
  }

  // 执行登录请求已完成
  public loginResult(data: any) {
    console.log('[DEBUG] loginResult:', data)
    // 登录正常
    if (data.code == 200) {
      // 记录登录成功返回的用户数据
      GameData.userInfo = data.userInfo
      // token缓存本地,如果本身就是token登录，没返回token
      if (data.way != 3) {
        localStorage.setItem("FISH_TOKEN", data.token);
      }
      // 移除登录页面
      UIMgr.Instance.removeUI('LoginUI')
      // 跳转到Hall
      if (!GameData.shareRoomId) {
        UIMgr.Instance.showUIView('HallUI')
      }
      else {
        UIMgr.Instance.showUIView('RoomUI')
      }
    }
    else {
      // 不是token登录,提示错误信息
      if (data.way != 3) {
        APP.UIMgr.showToast(data.err)
      }
      localStorage.removeItem('FISH_TOKEN')
      // 显示登录页
      UIMgr.Instance.showUIView('LoginUI')
    }
  }

  onDestroy() {
  }
}
