
import { _decorator, Component, Prefab } from 'cc';
import { EventMgr } from './Framework/Managers/EventMgr';
import { ResMgr } from './Framework/Managers/ResMgr';
import { SoundMgr } from './Framework/Managers/SoundMgr';
import { TimerMgr } from './Framework/Managers/TimerMgr';
import { UIMgr } from './Framework/Managers/UIMgr';
import { GameApp } from './Game/GameApp';
import GameData from './Game/Utils/GameData';
import Tools from './Game/Utils/Tools';
const { ccclass, property } = _decorator;

@ccclass('GameLanch')
export class GameLanch extends Component {

  public static Instance: GameLanch = null;

  @property(Prefab)
  public UILoading: Prefab = null;

  onLoad() { 
    // 单例
    if (GameLanch.Instance === null) {
      GameLanch.Instance = this;
    }
    else {
      this.destroy();
      return;
    }

    

    // 初始化-资源管理
    this.node.addComponent(ResMgr);
    // 初始化-声音管理
    this.node.addComponent(SoundMgr);
    // 初始化-定时器管理
    this.node.addComponent(TimerMgr);
    // 初始化-UI管理
    this.node.addComponent(UIMgr)
    // 初始化-事件订阅与发布
    this.node.addComponent(EventMgr)
    // 初始化-socket连接
    // this.node.addComponent(NetMgr);
    // 初始化-游戏模块
    this.node.addComponent(GameApp);

    // TODO 检查更新我们的资源

    // 初始化网络框架 - 单进程服务器直连
    this.connectToServer()
  }

  // 直连单进程服务器（替代原来的 gate → connector 两步流程）
  private connectToServer() {
    console.log('[DEBUG] connecting to single server at', GameData.wsConfig.host + ':' + GameData.wsConfig.port);
    globalThis.pinus.init({
      host: GameData.wsConfig.host,
      port: GameData.wsConfig.port,
      ssl: GameData.wsConfig.ssl,
      path: GameData.wsConfig.path,
      log: true
    }, () => {
      console.log('[DEBUG] connected to single server');
      // 进入游戏
      GameApp.Instance.enterGame();
      this.getJssdkConfig()
    })
  }

  // 获取JSSDK配置
  private getJssdkConfig() {
    globalThis.pinus.request('connector.entryHandler.getJssdkConfig', {
      url: window.location.href
    }, (data: any) => {
      console.log('JSSDK:',data);
      GameData.jssdkConfig = data
      Tools.initJSSDK('游戏名称', '乐享游戏，安全无挂。', GameData.shareUrl)
    })
  }
}
