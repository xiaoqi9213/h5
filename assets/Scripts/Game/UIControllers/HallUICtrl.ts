import { _decorator, Component, Node, Tween, Vec3, Label, Prefab, ImageAsset, SpriteFrame, Sprite, assetManager, Texture2D, tween, input, Input, Widget, AudioClip, Camera, Color } from 'cc';
const { ccclass, property } = _decorator;

import { UICtrl } from "./../../Framework/Managers/UICtrl";
import { Utils } from '../../Framework/Utils/Utils';
import { EventMgr } from '../../Framework/Managers/EventMgr';
import { SoundMgr } from '../../Framework/Managers/SoundMgr';
import { UIMgr } from '../../Framework/Managers/UIMgr';
import { ResMgr } from '../../Framework/Managers/ResMgr';
import APP from '../../Framework/Managers/APP';
import Cmd from '../ServerProxy/Cmd';
import Tools from '../Utils/Tools';
import GameData from '../Utils/GameData';
import Respones from '../ServerProxy/Respones';
import RoomProxy from '../ServerProxy/RoomProxy';
import { GameLanch } from '../../GameLanch';
import { SetUICtrl } from './SetUICtrl';
import { CaptureHelper } from '../Utils/CaptureHelper';

@ccclass('HallUICtrl')
export class HallUICtrl extends UICtrl {

  private fitBg() {
    Utils.fitBg(this.view['bg'])
  }

  onLoad(): void {
    super.onLoad();
    // 背景图片适配
    Utils.fitBg(this.view['bg'])
    EventMgr.Instance.addEventListener('screenChange', this, this.fitBg)

    // 动态加载新背景图
    this.loadBgImage()

    // 美化UI控件
    this.beautifyUI()

    this.playBgMusic()
    this.addEventListener()
    this.onClick()
    this.echoInfo()
  }

  /** 动态加载新背景图 */
  private loadBgImage() {
    const bgNode = this.view['bg']
    if (!bgNode) return
    const sprite = bgNode.getComponent(Sprite)
    if (!sprite) return

    // 先设置默认背景色，避免图片加载失败时报错
    sprite.color = new Color(25, 30, 60, 255)

    // 可选：如果需要加载自定义背景图，取消下面注释并确保图片存在
    // const bgUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1) + 'UILoading_bg.jpg'
    // assetManager.loadRemote<ImageAsset>(bgUrl, (err, imageAsset) => {
    //   if (err) {
    //     console.log('[HallUI] 使用默认背景色')
    //     return
    //   }
    //   const sf = SpriteFrame.createWithImage(imageAsset)
    //   sprite.spriteFrame = sf
    //   sprite.color = new Color(255, 255, 255, 255)
    //   Utils.fitBg(bgNode)
    // })
  }

  /** 美化顶部信息栏和按钮 */
  private beautifyUI() {
    this.beautifyTopBar()
    this.beautifyButtons()
  }

  /** 美化顶部信息栏 */
  private beautifyTopBar() {
    // top_bg: 半透明深色，带渐变感，和背景融合不突兀
    const topBg = this.view['top/top_bg']
    if (topBg) {
      const sprite = topBg.getComponent(Sprite)
      if (sprite) {
        sprite.color = new Color(20, 20, 50, 200)
      }
    }

    // 头像边框区域 - 如果有 avatar_group 节点，给头像区域加个半透明底色
    const avatarGroup = this.view['top/avatar_group']
    if (avatarGroup) {
      const sp = avatarGroup.getComponent(Sprite)
      if (sp) {
        sp.color = new Color(255, 255, 255, 255)
      }
    }

    // 用户名：柔和白色
    const nameLabel = this.view['top/name']?.getComponent(Label)
    if (nameLabel) {
      nameLabel.color = new Color(245, 245, 245, 255)
    }

    // ID：柔和灰白
    const idLabel = this.view['top/ID']?.getComponent(Label)
    if (idLabel) {
      idLabel.color = new Color(200, 200, 210, 255)
    }

    // 房卡标签
    const labelLabel = this.view['top/label']?.getComponent(Label)
    if (labelLabel) {
      labelLabel.color = new Color(200, 200, 210, 255)
    }

    // 房卡数量：柔和金色
    const cardsLabel = this.view['top/cards']?.getComponent(Label)
    if (cardsLabel) {
      cardsLabel.color = new Color(255, 215, 80, 255)
      cardsLabel.isBold = true
    }
  }

  /** 美化创建房间和加入房间按钮 */
  private beautifyButtons() {
    // 创建房间按钮：橙色主题
    const createBtn = this.view['middle_btns/create_btn']
    if (createBtn) {
      const sprite = createBtn.getComponent(Sprite)
      if (sprite) {
        sprite.color = new Color(232, 93, 38, 245)
      }
      // 按钮文字：黑色→白色加粗
      const createLabel = this.view['middle_btns/create_btn/Label']?.getComponent(Label)
      if (createLabel) {
        createLabel.color = new Color(255, 255, 255, 255)
        createLabel.isBold = true
        createLabel.fontSize = 42
      }
    }

    // 加入房间按钮：金色主题
    const joinBtn = this.view['middle_btns/join_btn']
    if (joinBtn) {
      const sprite = joinBtn.getComponent(Sprite)
      if (sprite) {
        sprite.color = new Color(247, 168, 54, 245)
      }
      // 按钮文字：黑色→白色加粗
      const joinLabel = this.view['middle_btns/join_btn/Label']?.getComponent(Label)
      if (joinLabel) {
        joinLabel.color = new Color(255, 255, 255, 255)
        joinLabel.isBold = true
        joinLabel.fontSize = 42
      }
    }
  }

  // 播放大厅背景音乐
  private playBgMusic() { 
    // 播放背景音乐
    let bgMusic = APP.ResMgr.getAsset('Musics', 'bg_hall')
    APP.SoundMgr.playBgMusic(bgMusic)
  }

  // 显示用户信息
  private echoInfo() {
    let userInfo: any = GameData.userInfo
    if (!userInfo) return

    // 用户名
    const nameNode = this.view['top/name']
    if (nameNode) {
      const nameLabel = nameNode.getComponent(Label)
      if (nameLabel) nameLabel.string = Tools.formatName(userInfo.name)
    }

    // ID
    const idNode = this.view['top/ID']
    if (idNode) {
      const idLabel = idNode.getComponent(Label)
      if (idLabel) idLabel.string = userInfo.id
    }

    // 房卡
    const cardsNode = this.view['top/cards']
    if (cardsNode) {
      const cardsLabel = cardsNode.getComponent(Label)
      if (cardsLabel) cardsLabel.string = userInfo.cards
    }

    // 头像
    const avatarNode = this.view['top/avatar_group/mask/avatar/pic']
    if (userInfo.avatar && avatarNode) {
      ResMgr.Instance.loadRemote(userInfo.avatar).then((asset: ImageAsset) => {
        const avatarSprite = avatarNode.getComponent(Sprite)
        if (avatarSprite) avatarSprite.spriteFrame = SpriteFrame.createWithImage(asset)
      }).catch(() => {})
    }
  }

  // 监听点击
  private isMoreOpened: boolean = false
  private onClick() {
    // 全屏事件
    input.on(Input.EventType.TOUCH_START, () => {
      this.closeMore()
    }, this)

    // 加入房间
    this.joinRoom();
    // 打开面板-创建房间
    this.addButtonListener('middle_btns/create_btn', this, () => {
      APP.SoundMgr.playSound()
      APP.ResMgr.preloadAsset('GUI', 'CreateRoomUI', Prefab, () => {
        UIMgr.Instance.showUIView('CreateRoomUI')
      })
    })
    // 更多
    this.addButtonListener('bottom/more_btn', this, () => {
      APP.SoundMgr.playSound()
      // 打开
      if (!this.isMoreOpened) {
        this.isMoreOpened = true
        let wg: Widget = this.view['more'].getComponent(Widget)
        tween()
          .target(wg)
          .to(0.2, { bottom: 100 })
          .start()
      }
      else {
        this.closeMore()
      }
    })
    // 设置
    this.addButtonListener('more/set_btn', this, () => {
      APP.SoundMgr.playSound()
      APP.ResMgr.preloadAsset('GUI', 'SetUI', Prefab, () => {
        let com: any = APP.UIMgr.showUIView('SetUI')
        com.showExitBtn()
        this.closeMore()
      })
    })
    // 好友
    this.addButtonListener('bottom/friends_btn', this, async () => {
      // APP.SoundMgr.playSound()
    })
  }
  // 关闭更多
  private closeMore() {
    if (this.isMoreOpened) {
      this.isMoreOpened = false
      let wg: Widget = this.view['more'].getComponent(Widget)
      tween()
        .target(wg)
        .to(0.2, { bottom: -360 })
        .start()
    }
  }

  // 加入房间
  private joinRoom() {
    // 打开面板
    this.addButtonListener('middle_btns/join_btn', this, () => {
      SoundMgr.Instance.playSound()
      this.view['join_room_panel'].active = true
      this.view['join_room_panel/panel'].setScale(0, 0, 0)
      new Tween(this.view['join_room_panel/panel'])
        .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
        .start();
    });
    // 关闭面板
    this.addButtonListener('join_room_panel/panel/close_btn', this, () => {
      SoundMgr.Instance.playSound()
      this.view['join_room_panel'].active = false
    });

    // 点击事件-0-9 重输 删除
    let onBtnClickHandler = (event: any) => {
      SoundMgr.Instance.playSound();
      let name: string = event.node.name;
      // 重输
      if (name == 'reset') {
        let tips = ['', '请', '输', '入', '房', '间', '号'];
        for (let i: number = 1; i <= 6; i++) {
          let label = this.view[`join_room_panel/panel/entryed_bg/num${i}`].getComponent(Label);
          label.string = tips[i];
        }
      }
      // 删除
      else if (name == 'del') {
        for (let i: number = 6; i >= 1; i--) {
          let label = this.view[`join_room_panel/panel/entryed_bg/num${i}`].getComponent(Label);
          if (['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(label.string) > -1) {
            label.string = ''
            if (i == 1) {
              let tips = ['', '请', '输', '入', '房', '间', '号'];
              for (let j: number = 1; j <= 6; j++) {
                let label = this.view[`join_room_panel/panel/entryed_bg/num${j}`].getComponent(Label);
                label.string = tips[j];
              }
            }
            break;
          }
        }
      }
      // 0-9
      else {
        for (let i: number = 1; i <= 6; i++) {
          let label = this.view[`join_room_panel/panel/entryed_bg/num${i}`].getComponent(Label);
          if (['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(label.string) == -1) {
            label.string = name;
            // 一旦开始输入了后，把提示清空
            if (i == 1) {
              for (let i: number = 2; i <= 6; i++) {
                let label = this.view[`join_room_panel/panel/entryed_bg/num${i}`].getComponent(Label);
                label.string = ''
              }
            }
            // 如果输满了6个数字，执行进入房间逻辑
            if (i == 6) {
              onJoinRoomHandler()
            }
            break;
          }
        }
      }
    }
    // 监听点击-0-9 重输 删除
    for (let i: number = 0; i < 10; i++) {
      this.addButtonListener(`join_room_panel/panel/bg3/${i}`, this, onBtnClickHandler);
    }
    this.addButtonListener('join_room_panel/panel/bg3/reset', this, onBtnClickHandler);
    this.addButtonListener('join_room_panel/panel/bg3/del', this, onBtnClickHandler);

    // 加入房间事件
    let onJoinRoomHandler = () => {
      let num: string = "";
      for (let i: number = 1; i <= 6; i++) {
        let label = this.view[`join_room_panel/panel/entryed_bg/num${i}`].getComponent(Label);
        num += label.string;
      }
      // RoomProxy.Insance.joinRoom(num)
      // 加入房间
      globalThis.pinus.request('connector.entryHandler.joinRoom', {
        roomId: num
      }, (res: any) => {
        this.onJoinRoomRes(res)
      })
    }
  }

  // 监听网络事件
  private addEventListener() {
    APP.EventMgr.addEventListener('createRoomSuccess', this, this.onCreateRoomSuccess)
  }
  // 移除事件监听
  private removeEventListener() {
    // 注销监听-屏幕尺寸变化
    EventMgr.Instance.removeListenner('screenChange', this, this.fitBg)
  }
  // 监听事件-创建房间成功-由创建房间页面发出
  private onCreateRoomSuccess(msg: any) {
    // 移除创建房间面板
    APP.UIMgr.removeUI('CreateRoomUI')
    // 加入房间
    globalThis.pinus.request('connector.entryHandler.joinRoom', {
      roomId: msg.roomId
    }, (res: any) => {
      this.onJoinRoomRes(res)
    })
  }

  // 监听事件-加入房间
  private onJoinRoomRes(msg: any) {
    // console.log(msg);
    if (msg.code == 200) {
      // 记录房间id
      GameData.roomId = msg.roomId;
      // 关闭加入房间面板
      this.view['join_room_panel'].active = false
      // 显示资源加载页面
      APP.UIMgr.showUILoading(GameLanch.Instance.UILoading);
      var resPkg = {
        'Sounds': AudioClip,
        'Musics': [
          {
            typeAsset: AudioClip,
            urls: ['bg_room']
          }
        ],
        'GUI': [
          {
            typeAsset: Prefab, urls: ['RoomUI']
          }
        ]
      }
      // 加载游戏资源
      APP.ResMgr.preloadResPkg(resPkg, (now: any, total: any) => {
        EventMgr.Instance.emit('loadProgress', { now, total });
      }, () => {
        // 移除加载
        APP.UIMgr.removeUI('UILoading')
        // 进入游戏页面
        APP.UIMgr.showUIView('RoomUI')
      })
    }
    else {
      APP.UIMgr.showAlert(msg.err)
    }
  }

  onDestroy() {
    this.removeEventListener()
  }
}
