import { UICtrl } from "./../../Framework/Managers/UICtrl";
import { _decorator, Node, Label, Tween, Vec3, instantiate, UITransform, Sprite, tween, Button, sp, ParticleSystem2D, Vec2, SpriteFrame, ImageAsset, Widget, v3, math, Layout, Prefab, approx, resources } from 'cc';
import APP from "../../Framework/Managers/APP";
import GameData from "../Utils/GameData";
import { PlayerCtrl } from "../../../AssetsPackage/GUI/Component/Room/PlayerCtrl";
import { SoundMgr } from "../../Framework/Managers/SoundMgr";
import Tools from "../Utils/Tools";
import { CaptureHelper } from "../Utils/CaptureHelper";
const { ccclass, property } = _decorator;

@ccclass('RoomUICtrl')
export class RoomUICtrl extends UICtrl {

  // 玩家下标对应预制体
  private prefabMap = {}
  // 玩家下标对应预制体的组件
  private userComsMap = {}
  // 自己的下标
  private index: number = -1;
  // 房间信息
  private roomInfo = null;
  // 全量扑克SpriteFrame
  private pokerSpriteFrames: any = {}
  // 全量操作SpriteFrame
  private handleSpriteFrames: any = {}
  // 手牌数组
  private pokerNodes: any = {}
  // 是否发送聊天,防止频繁发送
  private isCanSendChat: boolean = true

  // 倒计时节点
  private cdNode: Node;
  // 倒计时文本
  private cdLabel: Label;
  private second: number = 0;
  private intervalId: any = null;
  onLoad(): void {
    super.onLoad();
    // 初始化
    this.init()
    // 监听事件
    this.addEventListener()
    // 添加点击事件
    this.addOnClick()
    this.playBgMusic()
  }
  // 销毁
  onDestroy() {
    this.removeEventListener()
  }
  // 播放大厅背景音乐
  private playBgMusic() {
    // 播放背景音乐
    let bgMusic = APP.ResMgr.getAsset('Musics', 'bg_room')
    APP.SoundMgr.playBgMusic(bgMusic)
  }

  private init() {
    // 倒计时
    this.cdNode = this.view['countdown']
    this.cdLabel = this.view['countdown/Label'].getComponent(Label)
    // 获取全量扑克SpriteFrame
    for (let i: number = 0; i < this.view['temp/allPoker'].children.length; i++) {
      let item: Node = this.view['temp/allPoker'].getChildByName(`poker_${i}`)
      this.pokerSpriteFrames[i] = item.getComponent(Sprite).spriteFrame
    }
    // 手牌数组 
    for (let i: number = 1; i <= 4; i++) {
      let node: Node = this.view['bottom'].getChildByName(`poker_${i}`)
      this.pokerNodes[i] = node
    }
    // 获取全量操作SpriteFrame
    for (let i: number = 0; i < this.view['temp/handleIcon'].children.length; i++) {
      let item: Node = this.view['temp/handleIcon'].children[i]
      let key: number = parseInt(item.children[0].getComponent(Label).string)
      this.handleSpriteFrames[key] = item.getComponent(Sprite).spriteFrame
    }
    // 动态加载水鱼(13)和水鱼天下(14)图标
    resources.load('texture/handle_show_shuiyu/spriteFrame', SpriteFrame, (err, spriteFrame) => {
      if (!err) this.handleSpriteFrames[13] = spriteFrame
    })
    resources.load('texture/handle_show_shuiyutianxia/spriteFrame', SpriteFrame, (err, spriteFrame) => {
      if (!err) this.handleSpriteFrames[14] = spriteFrame
    })
    // 渲染聊天消息
    let chatItem: Node = this.view['panel_chat/dialog/scrollView_1/view/content'].children[0]
    this.view['panel_chat/dialog/scrollView_1/view/content'].removeAllChildren()
    for (let item of GameData.chatMessage) {
      let node: Node = instantiate(chatItem)
      node.getChildByName('text').getComponent(Label).string = item.message
      node.getChildByName('id').getComponent(Label).string = `${item.id}`
      this.view['panel_chat/dialog/scrollView_1/view/content'].addChild(node)
    }

    // 是否从分享进来的
    if (GameData.shareRoomId) {
      let roomId = GameData.shareRoomId
      // 查询房间信息
      globalThis.pinus.request('connector.entryHandler.getRoom', {
        roomId: GameData.shareRoomId
      }, (data: any) => {
        GameData.shareRoomId = ''
        // 缓存里面的数据不存在了
        if (!data.room) {
          // 显示解散提示
          APP.UIMgr.showAlert('加入失败，房间已解散。', () => {
            globalThis.wx.closeWindow()
          })
          return
        }
        // 房间已解散
        if (data.roomState == roomStatus.DISMISS) {
          // 显示解散提示
          APP.UIMgr.showAlert('加入失败，房间已解散。', () => {
            globalThis.wx.closeWindow()
          })
          return
        }
        // 房间已结束
        if (data.roomState == roomStatus.ENDED) {
          // TODO 显示战绩
        }
        // 房间已满
        if (data.users.length >= [0, 6, 9][data.room.userType]) {
          APP.UIMgr.showAlert('加入房间，房间人数已满。', () => {
            globalThis.wx.closeWindow()
          })
          return
        }
        // 加入房间
        globalThis.pinus.request('connector.entryHandler.joinRoom', {
          roomId: roomId
        }, (res: any) => {
          if (res.code == 200) {
            this.getRoom(res.roomId)
          }
          else {
            APP.UIMgr.showAlert(res.err, () => {
              globalThis.wx.closeWindow()
            })
          }
        })
      })
    }
    // 非分享进来的
    else {
      this.getRoom(GameData.roomId)
    }
  }
  // 获取房间信息
  private getRoom(roomId: any) {
    // 网络请求-获取房间信息  
    globalThis.pinus.request('connector.entryHandler.getRoom', {
      roomId: roomId
    }, (data: any) => {
      console.log(data);
      this.onGetRoomRes(data)
    })
  }

  // 监听事件-获取房间信息
  private onGetRoomRes(msg: any) {
    // 记录房间
    this.roomInfo = msg
    // 显示房间信息
    this.showRoomConfig()
    // 获取玩家下标对应的预制体及组件
    this.getPrefab()
    // 初始化按钮
    this.showInitHandleBtn()
    // 中途进入房间,回显
    this.echoRoom()
  }
  // 中途进入房间
  private echoRoom() {
    switch (this.roomInfo.roomState) {
      // 准备中
      case roomStatus.WAIT_READY: {
        // 显示已准备玩家准备图标
        for (let user of this.roomInfo.users) {
          if (user.isReady == 1) {
            this.userComsMap[user.position].showReadyIcon()
          }
        }
        this.showHandleBtn()
        break;
      }
      // 等待抢庄
      case roomStatus.WAIT_ROB_DEALER: {
        for (let user of this.roomInfo.users) {
          if (user.isReady == 1) {
            // 显示扑克
            this.userComsMap[user.position].showPoker()
            // 显示已抢庄玩家的抢庄倍数
            if (user.robMultiple != 0) {
              this.userComsMap[user.position].showRobDealerMultiple(user.robMultiple)
            }
          }
        }
        this.showHandleBtn()
        break;
      }
      // 选择倍数
      case roomStatus.SELECT_MULTIPLE: {
        // 庄家下标
        let dealerIndex = this.roomInfo.dealerIndex
        // 显示庄家头像框/显示庄家图标/显示庄家抢庄倍数
        this.userComsMap[dealerIndex].showDealerBorder()
        this.userComsMap[dealerIndex].showDealerIcon()
        this.userComsMap[dealerIndex].showDealerMultiple(this.getUserInfo(dealerIndex).robMultiple)
        for (let user of this.roomInfo.users) {
          if (user.isReady != 1) {
            continue
          }
          // 显示扑克
          this.userComsMap[user.position].showPoker()
          // 显示已选择倍数玩家的倍数
          if (user.multiple != 0 && user.position != dealerIndex) {
            this.userComsMap[user.position].showMultiple(user.multiple)
          }
        }
        this.showHandleBtn()
        break;
      }
      // 加倍中
      case roomStatus.WAIT_DOUBLE: {
        // 庄家下标
        let dealerIndex = this.roomInfo.dealerIndex
        // 显示庄家头像框/显示庄家图标/显示庄家抢庄倍数
        this.userComsMap[dealerIndex].showDealerBorder()
        this.userComsMap[dealerIndex].showDealerIcon()
        this.userComsMap[dealerIndex].showDealerMultiple(this.getUserInfo(dealerIndex).robMultiple)
        for (let user of this.roomInfo.users) {
          if (user.isReady != 1) {
            continue
          }
          // 显示扑克
          this.userComsMap[user.position].showPoker()
          // 排除庄家
          if (user.position == dealerIndex) {
            continue
          }
          // 显示已选择倍数
          this.userComsMap[user.position].showMultiple(user.multiple)
          // 显示已加倍玩家加倍标识
          if (user.isDouble == 1) {
            this.userComsMap[user.position].showDouble(user.isDouble)
          }
        }
        this.showHandleBtn()
        break;
      }
      // 组装牌
      case roomStatus.MAKE_POKER: {
        // 显示庄家头像框/显示庄家图标/显示庄家抢庄倍数
        let dealerIndex = this.roomInfo.dealerIndex
        this.userComsMap[dealerIndex].showDealerBorder()
        this.userComsMap[dealerIndex].showDealerIcon()
        this.userComsMap[dealerIndex].showDealerMultiple(this.getUserInfo(dealerIndex).robMultiple)
        for (let user of this.roomInfo.users) {
          if (user.isReady != 1) {
            continue
          }
          // 显示扑克背面
          this.userComsMap[user.position].showPoker()
          // 自己显示扑克正面
          if (user.position == this.index) {
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          }
          // 非庄家
          if (user.position != this.roomInfo.dealerIndex) {
            // 显示选择倍数
            this.userComsMap[user.position].showMultiple(user.multiple)
            // 显示加倍标识
            this.userComsMap[user.position].showDouble(user.isDouble)
          }
          if (user.selectHandle != 0) {
            // 分扑
            this.userComsMap[dealerIndex].separatePoker()
            // 显示操作
            this.userComsMap[dealerIndex].showHandle(user.selectHandle, this.handleSpriteFrames)
            // 水鱼/水鱼天下
            if (user.selectHandle == 13 || user.selectHandle == 14) {
              // 渲染扑克正面
              this.userComsMap[dealerIndex].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
        // 我是庄家&我已撒扑
        if (this.roomInfo.dealerIndex == this.index) {
          if (this.getUserInfo(this.index).selectHandle != 0) {
            // 撒扑/强攻显示
            for (let user of this.roomInfo.users) {
              if (user.isReady != 1) {
                continue
              }
              if (user.selectHandle == 1 || user.selectHandle == 11) {
                // 渲染扑克正面
                this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
              }
            }
          }
        }
        // 我非庄家
        else {
          if (this.getUserInfo(this.roomInfo.dealerIndex).selectHandle != 0) {
            for (let user of this.roomInfo.users) {
              if (user.isReady != 1) {
                continue
              }
              // 非庄家撒扑/强攻显示扑克正面
              if ((user.selectHandle == 1 || user.selectHandle == 11) && user.position != this.roomInfo.dealerIndex) {
                // 渲染扑克正面
                this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
              }
            }
          }
        }
        this.showHandleBtn()
        break;
      }
      // 庄家操作
      case roomStatus.DEALER_HANDLE: {
        // 显示庄家头像框/显示庄家图标/显示庄家抢庄倍数
        let dealerIndex = this.roomInfo.dealerIndex
        this.userComsMap[dealerIndex].showDealerBorder()
        this.userComsMap[dealerIndex].showDealerIcon()
        this.userComsMap[dealerIndex].showDealerMultiple(this.getUserInfo(dealerIndex).robMultiple)
        // 显示正在被操作的玩家头像框
        this.userComsMap[this.roomInfo.room.handlePosition].showHandledBorder()
        for (let user of this.roomInfo.users) {
          if (user.isReady != 1) {
            continue
          }
          // 显示扑克背面
          this.userComsMap[user.position].showPoker()
          // 自己显示扑克正面
          if (user.position == this.index) {
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          }
          // 分扑
          this.userComsMap[user.position].separatePoker()
          // 显示操作
          this.userComsMap[user.position].showHandle(user.selectHandle, this.handleSpriteFrames)
          // 非庄家
          if (user.position != this.roomInfo.dealerIndex) {
            // 显示选择倍数
            this.userComsMap[user.position].showMultiple(user.multiple)
            // 显示加倍标识
            this.userComsMap[user.position].showDouble(user.isDouble)
          }

          // 以下内容不判断庄家
          if (user.position == this.roomInfo.dealerIndex) {
            continue
          }
          // 撒扑
          if (user.selectHandle == 1) {
            // 渲染扑克正面
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            // 庄家是否操作了
            if (user.handle1 != 0) {
              // 显示操作
              this.userComsMap[user.position].showHandle(user.handle1, this.handleSpriteFrames)
            }
            // 闲家是否操作了
            if (user.handle2 != 0) {
              // 显示操作
              this.userComsMap[user.position].showHandle(user.handle2, this.handleSpriteFrames)
            }
          }
          // 强攻/水鱼/水鱼天下
          else if (user.selectHandle == 11 || user.selectHandle == 13 || user.selectHandle == 14) {
            // 渲染扑克正面
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          }
          // 密牌
          else if (user.selectHandle == 8) {
            // 我是庄家&已选择开
            if (this.index == this.roomInfo.dealerIndex && user.handle1 == 10) {
              // 渲染扑克正面
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
        this.showHandleBtn()
        break;
      }
      // 闲家操作
      case roomStatus.PLAYER_HANDLE: {
        // 显示庄家头像框/显示庄家图标/显示庄家抢庄倍数
        let dealerIndex = this.roomInfo.dealerIndex
        this.userComsMap[dealerIndex].showDealerBorder()
        this.userComsMap[dealerIndex].showDealerIcon()
        this.userComsMap[dealerIndex].showDealerMultiple(this.getUserInfo(dealerIndex).robMultiple)
        for (let user of this.roomInfo.users) {
          if (user.isReady != 1) {
            continue
          }
          // 显示扑克
          this.userComsMap[user.position].showPoker()
          // 自己显示扑克正面
          if (user.position == this.index) {
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          }
          // 分扑
          this.userComsMap[user.position].separatePoker()
          // 显示操作
          this.userComsMap[user.position].showHandle(user.selectHandle, this.handleSpriteFrames)
          // 非庄家
          if (user.position != this.roomInfo.dealerIndex) {
            // 显示选择倍数
            this.userComsMap[user.position].showMultiple(user.multiple)
            // 显示加倍标识
            this.userComsMap[user.position].showDouble(user.isDouble)
          }

          // 以下内容不判断庄家
          if (user.position == this.roomInfo.dealerIndex) {
            continue
          }
          // 撒扑
          if (user.selectHandle == 1) {
            // 渲染扑克正面
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            // 显示庄家的操作
            this.userComsMap[user.position].showHandle(user.handle1, this.handleSpriteFrames)
            // 闲家是否操作了
            if (user.handle2 != 0) {
              // 显示操作
              this.userComsMap[user.position].showHandle(user.handle2, this.handleSpriteFrames)
            }
            else {
              // 我是被操作的人
              if (user.position == this.index) {
                // 庄家叫走,显示反操作按钮
                if (user.handle1 == 2) {
                  this.view['bottom/handle/playerHandle_1'].active = true
                }
                // 庄家叫杀
                else if (user.handle1 == 5) {
                  this.view['bottom/handle/playerHandle_2'].active = true
                }
              }
            }
          }
          // 强攻/水鱼/水鱼天下
          else if (user.selectHandle == 11 || user.selectHandle == 13 || user.selectHandle == 14) {
            // 渲染扑克正面
            this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          }
          // 密牌
          else if (user.selectHandle == 8) {
            // 我是庄家&已选择开
            if (this.index == this.roomInfo.dealerIndex && user.handle1 == 10) {
              // 渲染扑克正面
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
            // 显示庄家的操作
            this.userComsMap[user.position].showHandle(user.handle1, this.handleSpriteFrames)
          }
        }
        break;
      }
    }
  }

  // 显示房间配置信息
  private showRoomConfig() {
    let room = this.roomInfo.room
    // 人数
    this.view['top/num'].getComponent(Label).string = [0, 6, 9][room.userType]
    // 附加
    this.view['top/additional'].getComponent(Label).string = room.isDouble == 1 ? '加倍模式' : ''
    // 规则
    let rule = `${['', '抢庄', '随机', '轮庄'][room.waysType]}  最低${room.minMultiple}倍  `
    rule += `反${room.options[1]}  强攻${room.options[0]}  密开${room.options[2]}  密认${room.options[3]}  `
    rule += `水鱼${room.options[4]}  水鱼天下${room.options[5]}`
    this.view['top/rule'].getComponent(Label).string = rule
    // 房间号
    this.view['top/room_id'].getComponent(Label).string = room.id
    // 底分
    this.view['top/low_score'].getComponent(Label).string = room.lowScore + '分'
    // 当前局数
    this.updateCurrentGames()
    // 设置分享
    Tools.initJSSDK(`桌号：${room.id}-游戏名称`, rule, `${GameData.shareUrl}?roomId=${room.id}`)
  }
  // 更新当前局数
  private updateCurrentGames() {
    this.view['top/current_games'].getComponent(Label).string = `${this.roomInfo.current}/${[0, 6, 9, 12, 24][this.roomInfo.room.numType]}`
  }
  // 获取玩家下标对应预制体、预制体绑定的组件
  private getPrefab() {
    /**一、玩家下标对应的预制体 */
    // 获取自己的下标
    let index: number = -1;
    for (let user of this.roomInfo.users) {
      if (user.id == GameData.userInfo.id) {
        index = user.position
        break
      }
    }
    this.index = index
    // 自己对应的预制体
    this.prefabMap[index] = this.view['player-bottom']
    // 全量玩家预制体
    let userNum: number = [0, 6, 9][this.roomInfo.room.userType]
    let prefabs = {}
    if (userNum == 9) {
      prefabs[1] = this.view['content-9/left/player-group-1/player-left']
      prefabs[2] = this.view['content-9/left/player-group-2/player-left']
      prefabs[3] = this.view['content-9/left/player-group-3/player-left']
      prefabs[4] = this.view['content-9/left/player-group-4/player-left']
      prefabs[5] = this.view['content-9/right/player-group-5/player-right']
      prefabs[6] = this.view['content-9/right/player-group-6/player-right']
      prefabs[7] = this.view['content-9/right/player-group-7/player-right']
      prefabs[8] = this.view['content-9/right/player-group-8/player-right']
    }
    if (userNum == 6) {
      prefabs[1] = this.view['content-6/left/player-group-1/player-left']
      prefabs[2] = this.view['content-6/left/player-group-2/player-left']
      prefabs[3] = this.view['content-6/player-group-3/player-top']
      prefabs[4] = this.view['content-6/right/player-group-4/player-right']
      prefabs[5] = this.view['content-6/right/player-group-5/player-right']
    }

    // 获取其他玩家下标对应的预制体
    for (let i: number = 0; i < userNum; i++) {
      // 排除自己，自己固定在下方
      if (i == index) {
        continue
      }
      let otherIndex = i;
      if (i < index) {
        otherIndex += userNum
      }
      otherIndex = otherIndex - index
      // 除了自己外，其他玩家对应的预制体
      this.prefabMap[i] = prefabs[otherIndex]
    }

    /**二、玩家下标对应预制体的组件 */
    // 获取预制体绑定的组件、给组件赋值user
    for (let i in this.prefabMap) {
      let playerCtrl: PlayerCtrl = this.prefabMap[i].getComponent(PlayerCtrl)
      // 赋值全量扑克SpriteFrame
      playerCtrl.pokerSpriteFrames = this.pokerSpriteFrames
      this.userComsMap[i] = playerCtrl
      // 赋值user数据对象
      for (let user of this.roomInfo.users) {
        if (parseInt(i) == user.position) {
          playerCtrl.user = user
        }
      }
    }
    // 显示在房间的预制体
    this.showUsers()
  }
  // 显示用户信息
  private showUsers() {
    for (let user of this.roomInfo.users) {
      this.userComsMap[user.position].show(this.roomInfo.roomState)
    }
  }
  // 初始化刚进房间后的操作按钮
  private showInitHandleBtn() {
    // 我不是创建人,销毁邀请组件
    if (this.roomInfo.createUserId != GameData.userInfo.id) {
      this.view['bottom/handle/readyBtns/inviteBtn'].destroy()
    }
    // 调整加倍按钮
    let minMultiple: number = this.roomInfo.room.minMultiple
    if (minMultiple == 2) {
      this.view['bottom/handle/multipleBtns/btn_1'].active = false
    }
    else if (minMultiple == 3) {
      this.view['bottom/handle/multipleBtns/btn_1'].active = false
      this.view['bottom/handle/multipleBtns/btn_2'].active = false
    }
    else if (minMultiple == 5) {
      this.view['bottom/handle/multipleBtns/btn_1'].active = false
      this.view['bottom/handle/multipleBtns/btn_2'].active = false
      this.view['bottom/handle/multipleBtns/btn_3'].active = false
    }
    // 调整倒计时位置
    if (this.roomInfo.room.userType == 1) {
      this.view['countdown'].setPosition(new Vec3(99.505, 279.861, 0));
    }
    // 隐藏邀请
    //this.view['bottom/handle/readyBtns/inviteBtn'].active = false
    this.showHandleBtn()
  }
  // 根据下标获取玩家数据
  private getUserInfo(index: number) {
    return this.roomInfo.users.find((item: any) => item.position == index)
  }
  // 播放输赢动画
  private playWinLoseAni(score: number) {
    let ani: sp.Skeleton = this.view['dzz_cj_wl'].getComponent(sp.Skeleton)
    let track = ani.setAnimation(0, score < 0 ? 'dzz_cj_lose' : 'dzz_cj_win', false)
    if (track) {
      // 注册动画的结束回调
      ani.setCompleteListener(() => {
        ani.animation = ''
      })
    }
  }
  // 添加点击事件
  private addOnClick() {
    // 打开聊天panel
    this.addButtonListener('bottom/btns/chat_btn', this, () => {
      APP.SoundMgr.playSound()
      this.view['panel_chat'].active = true
    })
    // 关闭聊天panel
    this.addButtonListener('panel_chat', this, () => {
      this.view['panel_chat'].active = false
    })
    // 切换聊天/表情
    this.addButtonListener('panel_chat/dialog/tab/Toggle1', this, () => {
      if (this.view['panel_chat/dialog/scrollView_1'].active == true) {
        return
      }
      APP.SoundMgr.playSound()
      this.view['panel_chat/dialog/scrollView_1'].active = true
      this.view['panel_chat/dialog/scrollView_2'].active = false
    })
    this.addButtonListener('panel_chat/dialog/tab/Toggle2', this, () => {
      if (this.view['panel_chat/dialog/scrollView_2'].active == true) {
        return
      }
      APP.SoundMgr.playSound()
      this.view['panel_chat/dialog/scrollView_1'].active = false
      this.view['panel_chat/dialog/scrollView_2'].active = true
    })
    // 点击聊天 0-聊天 1-表情
    let sendChat = (type: number, id: number) => {
      console.log(type, id);
      // 网络请求-发送聊天
      globalThis.pinus.notify('room.roomHandler.sendChat', {
        type,
        id,
        position: this.index
      }, (data: any) => {
        console.log(data);
      })
    }
    for (let item of this.view['panel_chat/dialog/scrollView_1/view/content'].children) {
      item.on('click', (event: any) => {
        APP.SoundMgr.playSound()
        if (!this.isCanSendChat) {
          APP.UIMgr.showToast('操作太频繁，请休息一会！')
        }
        else {
          let node: Node = event.node
          let id: number = parseInt(node.getChildByName('id').getComponent(Label).string)
          sendChat(0, id)
          this.isCanSendChat = false
          setTimeout(() => {
            this.isCanSendChat = true
          }, 3000);
        }
        this.view['panel_chat'].active = false
      }, this)
    }
    for (let item of this.view['panel_chat/dialog/scrollView_2/view/content'].children) {
      item.on('click', (event: any) => {
        APP.SoundMgr.playSound()
        if (!this.isCanSendChat) {
          APP.UIMgr.showToast('操作太频繁，请休息一会！')
        }
        else {
          let node: Node = event.node
          let id: number = parseInt(node.getChildByName('id').getComponent(Label).string)
          sendChat(1, id)
          this.isCanSendChat = false
          setTimeout(() => {
            this.isCanSendChat = true
          }, 3000);
        }
        this.view['panel_chat'].active = false
      })
    }
    // 设置
    this.addButtonListener('bottom/btns/set_btn', this, () => {
      APP.SoundMgr.playSound()
      APP.ResMgr.preloadAsset('GUI', 'SetUI', Prefab, () => {
        APP.UIMgr.showUIView('SetUI')
      })
    })
    // 退出房间
    this.addButtonListener('top/back_btn', this, () => {
      APP.SoundMgr.playSound()
      this.view['alert_panel'].active = true
      this.view['alert_panel/panel'].setScale(0, 0, 0)
      new Tween(this.view['alert_panel/panel'])
        .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
        .start();
    })
    // 退出房间-确定
    this.addButtonListener('alert_panel/panel/confirm_btn', this, () => {
      SoundMgr.Instance.playSound()
      // 网络请求-退出房间
      globalThis.pinus.request('room.roomHandler.quitRoom', {
        position: this.index
      }, (data: any) => {
        if (!data.err) {
          APP.UIMgr.showAlert('退出房间成功', () => {
            globalThis.wx.closeWindow()
          })
        }
        else {
          APP.UIMgr.showAlert(data.err)
        }
      })
    })
    // 退出房间-取消
    this.addButtonListener('alert_panel/panel/cancel_btn', this, () => {
      SoundMgr.Instance.playSound()
      this.view['alert_panel'].active = false
    })
    // 准备
    this.addButtonListener('bottom/handle/readyBtns/readyBtn', this, () => {
      SoundMgr.Instance.playSound()
      // 网络请求-准备
      globalThis.pinus.notify('room.roomHandler.ready', {
        position: this.index
      }, (data: any) => {
        console.log(data);
      })
    })
    // 邀请
    this.addButtonListener('bottom/handle/readyBtns/inviteBtn', this, () => {
      console.log('邀请');
    })
    // 抢庄  
    let sendRobMultiple = (value: number) => {
      console.log('发送抢庄倍数-', value);

      // 网络请求-抢庄    
      globalThis.pinus.notify('room.roomHandler.robDealer', {
        position: this.index,
        multiple: value
      })
    }
    for (let node of this.view['bottom/handle/robDealerBtns'].children) {
      node.on('click', (event: any) => {
        APP.SoundMgr.playSound()
        let value = event.node.children[1].getComponent(Label).string
        sendRobMultiple(value)
      }, this)
    }
    // 选择倍数
    let sendMultiple = (value: number) => {
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.multiple', {
        position: this.index,
        multiple: value
      })
    }
    for (let item of this.view['bottom/handle/multipleBtns'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let value = event.node.children[1].getComponent(Label).string
        sendMultiple(parseInt(value))
      }, this)
    }
    // 是否加倍
    this.addButtonListener('bottom/handle/doubleBtns/btn_1', this, () => {
      APP.SoundMgr.playSound()
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.double', {
        position: this.index,
        // 不加倍
        value: 2
      })
    })
    this.addButtonListener('bottom/handle/doubleBtns/btn_2', this, () => {
      APP.SoundMgr.playSound()
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.double', {
        position: this.index,
        // 加倍
        value: 1
      })
    })
    // 点击扑克牌进行分扑
    this.view['make_panel/left'].removeAllChildren()
    this.view['make_panel/right'].removeAllChildren()
    for (let index in this.pokerNodes) {
      this.pokerNodes[index].on('click', (event: Button) => {
        if (this.roomInfo.roomState != roomStatus.MAKE_POKER) {
          return
        }
        let left: Node = this.view['make_panel/left']
        let right: Node = this.view['make_panel/right']
        if (left.children.length != 0 && right.children.length != 0) {
          return
        }
        APP.SoundMgr.playSound('fapai')
        let poker: Node = event.node
        let pokerWp = poker.getWorldPosition()
        let copy: Node = instantiate(poker)
        let copyWp: Vec3;
        if (left.children.length == 0) {
          copyWp = left.getWorldPosition()
          left.addChild(copy)
        }
        else {
          copyWp = right.getWorldPosition()
          right.addChild(copy)
        }
        copy.setWorldPosition(pokerWp)
        poker.active = false
        tween()
          .target(copy)
          .to(0.1, { worldPosition: copyWp }, { 'easing': 'linear' })
          .start()
        copy.on('click', () => {
          APP.SoundMgr.playSound('fapai')
          tween()
            .target(copy)
            .to(0.1, { worldPosition: pokerWp }, { 'easing': 'linear' })
            .call(() => {
              poker.active = true
              copy.destroy()
            })
            .start()
        }, this)
      })
    }
    // 选择操作撒扑、闷牌、强攻、闷赔、水鱼、水鱼天下
    let selectHandle = (handle: number, cards: Array<number>) => {
      console.log('发送操作：', handle, cards);
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.make', {
        position: this.index,
        handle: handle,
        cards: cards
      })
    }
    for (let item of this.view['bottom/handle/selectHandles'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let handleStr = event.node.children[1].getComponent(Label).string
        let handle: number = parseInt(handleStr)
        if (handle == 13 || handle == 14) {
          selectHandle(handle, this.getUserInfo(this.index).cards)
          return
        }
        let left: Node = this.view['make_panel/left']
        let right: Node = this.view['make_panel/right']
        if (left.children.length == 0 || right.children.length == 0) {
          // APP.UIMgr.showToast('请选择两张牌分扑')
          return
        }
        let cards: Array<number> = []
        // 先装上面的两张牌
        let handCards: Array<number> = this.getUserInfo(this.index).cards
        let arrIndex = left.children[0].children[0].getComponent(Label).string
        cards.push(handCards[parseInt(arrIndex)])
        arrIndex = right.children[0].children[0].getComponent(Label).string
        cards.push(handCards[parseInt(arrIndex)])
        // 再装剩下的两张牌
        for (let v of handCards) {
          if (cards.indexOf(v) == -1) {
            cards.push(v)
          }
        }
        selectHandle(handle, cards)
      }, this)
    }
    // 庄家选择操作
    let sendDealerHandle = (handle: number, handlePosition: number) => {
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.dealerHandle', {
        handlePosition: handlePosition,
        handle: handle
      })
    }
    for (let item of this.view['bottom/handle/dealerHandle_1'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let handleStr = event.node.children[1].getComponent(Label).string
        let handle: number = parseInt(handleStr)
        sendDealerHandle(handle, this.roomInfo.room.handlePosition)
      })
    }
    for (let item of this.view['bottom/handle/dealerHandle_2'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let handleStr = event.node.children[1].getComponent(Label).string
        let handle: number = parseInt(handleStr)
        sendDealerHandle(handle, this.roomInfo.room.handlePosition)
      })
    }
    // 闲家操作
    let sendPlayerHandle = (handle: number) => {
      // 网络请求-选择倍数
      globalThis.pinus.notify('room.roomHandler.playerHandle', {
        position: this.index,
        handle: handle
      })
    }
    for (let item of this.view['bottom/handle/playerHandle_1'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let handleStr = event.node.children[1].getComponent(Label).string
        let handle: number = parseInt(handleStr)
        sendPlayerHandle(handle)
      })
    }
    for (let item of this.view['bottom/handle/playerHandle_2'].children) {
      item.on('click', (event: Button) => {
        APP.SoundMgr.playSound()
        let handleStr = event.node.children[1].getComponent(Label).string
        let handle: number = parseInt(handleStr)
        sendPlayerHandle(handle)
      })
    }

    // 打开选择
    this.addButtonListener('change_btn', this, () => {
      this.view['panel_change'].active = true
    })
    // 关闭选择
    this.addButtonListener('panel_change/mark', this, () => {
      this.view['panel_change'].active = false
    })
    // 确定选择
    this.addButtonListener('panel_change/content/button', this, () => {
      let children: Node[] = this.view['panel_change/content/selected'].children
      if (children.length != 4) {
        return
      }
      let cards: number[] = []
      for (let node of children) {
        let id: number = +node.getChildByName('id').getComponent(Label).string
        cards.push(id)
      }
      globalThis.pinus.request('room.roomHandler.change', {
        position: this.index, 
        cards: cards
      }, (res: any) => {
        if (res.code != 200) {
          return
        }
        this.view['panel_change'].active = false
        this.userComsMap[this.index].setPokerValue(cards, this.pokerSpriteFrames)
        let user = this.getUserInfo(this.index)
        user.cards = cards
        user.cardModel = res.cardModel        
        // 显示按钮
        let childArr = this.view['bottom/handle/selectHandles'].children
        for (let node of childArr) {
          node.active = false
        }
        if (res.cardModel == 2) {
          childArr[4].active = true
        }
        else if (res.cardModel == 3) {
          childArr[5].active = true
        }
        else {
          if (this.roomInfo.dealerIndex == this.index) {
            childArr[0].active = true
          }
          else {
            childArr[0].active = true
            childArr[1].active = true
            childArr[2].active = true
            childArr[3].active = true
          }
        }
      })
    })
  }
  // 显示操作按钮
  private showHandleBtn() {
    let user = this.getUserInfo(this.index)
    switch (this.roomInfo.roomState) {
      // 准备阶段
      case roomStatus.WAIT_READY:
        this.view['bottom/handle/readyBtns'].active = false
        this.view['bottom/handle/waitTip'].active = false
        this.view['bottom/handle/robDealerBtns'].active = false
        this.view['bottom/handle/multipleBtns'].active = false
        this.view['bottom/handle/doubleBtns'].active = false
        this.view['make_panel'].active = false
        this.view['bottom/handle/selectHandles'].active = false
        this.view['bottom/handle/dealerHandle_1'].active = false
        this.view['bottom/handle/dealerHandle_2'].active = false
        if (user.isReady != 1) {
          this.view['bottom/handle/readyBtns'].active = true
        }
        break;
      // 抢庄阶段
      case roomStatus.WAIT_ROB_DEALER:
        // 隐藏其他  
        this.view['bottom/handle/readyBtns'].active = false
        if (user.robMultiple == 0 && user.isReady == 1) {
          this.view['bottom/handle/robDealerBtns'].active = true
        }
        break;
      // 选择倍数阶段
      case roomStatus.SELECT_MULTIPLE:
        this.view['bottom/handle/readyBtns'].active = false
        this.view['bottom/handle/waitTip'].active = false
        this.view['bottom/handle/robDealerBtns'].active = false
        console.log(this.roomInfo.dealerIndex);

        // 我是庄家
        if (this.roomInfo.dealerIndex == this.index) {
          this.view['bottom/handle/waitTip'].getComponent(Label).string = '等待闲家操作'
          this.view['bottom/handle/waitTip'].active = true
        }
        else {
          if (user.multiple == 0 && user.isReady == 1) {
            this.view['bottom/handle/multipleBtns'].active = true
          }
        }
        break;
      // 加倍阶段
      case roomStatus.WAIT_DOUBLE:
        this.view['bottom/handle/readyBtns'].active = false
        this.view['bottom/handle/waitTip'].active = false
        this.view['bottom/handle/robDealerBtns'].active = false
        this.view['bottom/handle/multipleBtns'].active = false
        // 渲染扑克
        if (user.isReady == 1 && user.cards.length > 0) {
          // 渲染扑克
          this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          this.userComsMap[user.position].showPoker()
        }
        // 我是庄家
        if (this.roomInfo.dealerIndex == this.index) {
          this.view['bottom/handle/waitTip'].getComponent(Label).string = '等待闲家加倍'
          this.view['bottom/handle/waitTip'].active = true
        }
        else {
          if (user.isDouble != 1 && user.isReady == 1) {
            this.view['bottom/handle/doubleBtns'].active = true
          }
        }
        break;
      // 组装牌阶段
      case roomStatus.MAKE_POKER:
        this.view['bottom/handle/readyBtns'].active = false
        this.view['bottom/handle/waitTip'].active = false
        this.view['bottom/handle/robDealerBtns'].active = false
        this.view['bottom/handle/multipleBtns'].active = false
        this.view['bottom/handle/doubleBtns'].active = false
        if (user.selectHandle == 0 && user.isReady == 1 && user.cards.length > 0) {
          // 渲染扑克
          this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
          this.userComsMap[user.position].showPoker()
          // 显示按钮
          let childArr = this.view['bottom/handle/selectHandles'].children
          for (let node of childArr) {
            node.active = false
          }
          let isOpenPanel: boolean = false
          if (user.cardModel == 2) {
            childArr[4].active = true
          }
          else if (user.cardModel == 3) {
            childArr[5].active = true
          }
          else {
            isOpenPanel = true
            if (this.roomInfo.dealerIndex == this.index) {
              childArr[0].active = true
            }
            else {
              childArr[0].active = true
              childArr[1].active = true
              childArr[2].active = true
              childArr[3].active = true
            }
          }
          // 打开组装牌panel
          if (isOpenPanel) {
            this.view['make_panel'].setScale(0, 0, 0)
            this.view['make_panel'].active = true
            new Tween(this.view['make_panel'])
              .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
              .start();
          }
          this.view['bottom/handle/selectHandles'].active = true
        }
        break;
      // 庄家操作
      case roomStatus.DEALER_HANDLE:
        this.view['bottom/handle/readyBtns'].active = false
        this.view['bottom/handle/waitTip'].active = false
        this.view['bottom/handle/robDealerBtns'].active = false
        this.view['bottom/handle/multipleBtns'].active = false
        this.view['bottom/handle/doubleBtns'].active = false
        this.view['make_panel'].active = false
        this.view['bottom/handle/selectHandles'].active = false
        // 庄家操作按钮
        this.view['bottom/handle/dealerHandle_1'].active = false
        this.view['bottom/handle/dealerHandle_2'].active = false
        // 如果我是庄家
        if (this.roomInfo.dealerIndex == this.index) {
          let selectHandle: number = this.roomInfo.users[this.roomInfo.room.handlePosition].selectHandle
          // 玩家撒扑
          if (selectHandle == 1) {
            this.view['bottom/handle/dealerHandle_1'].active = true
          }
          // 玩家密牌
          else if (selectHandle == 8) {
            this.view['bottom/handle/dealerHandle_2'].active = true
          }
        }
        break;
    }
  }
  // 监听网络事件
  private addEventListener() {
    // 监听-倒计时
    globalThis.pinus.on('onCountDown', (data: any) => {
      console.log('倒计时', data);
      if (this.roomInfo.roomId != data.roomId) return
      this.second = data.second
      if (this.intervalId) {
        clearInterval(this.intervalId)
      }
      // 显示
      if (data.type == 1) {
        this.cdLabel.string = `${this.second}`
        this.intervalId = setInterval(() => {
          this.second--
          this.cdLabel.string = `${this.second}`
          if (this.second <= 0) {
            clearInterval(this.intervalId)
          }
        }, 1000);
        // 显示倒计时node
        // if (this.cdNode.scale.x != 0) return
        tween(this.cdNode)
          .to(0.2, { scale: new Vec3(0.6, 0.6, 1) })
          .start()
      }
      // 关闭
      else {
        tween(this.cdNode)
          .to(0.2, { scale: new Vec3(0, 0, 0) })
          .start()
      }
    })
    // 监听-用户进入房间
    globalThis.pinus.on('onUserEnter', (data: any) => {
      console.log('有用户加入房间', data.user);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      let user = data.user
      let playerCtrl: PlayerCtrl = this.prefabMap[user.position].getComponent(PlayerCtrl)
      this.userComsMap[user.position] = playerCtrl
      playerCtrl.user = user
      // 显示用户预制体
      this.userComsMap[user.position].show(this.roomInfo.roomState)
      // 加入用户表
      this.roomInfo.users.push(user)
    })
    // 监听-用户退出房间
    globalThis.pinus.on('onUserLeave', (data: any) => {
      console.log('有用户退出房间', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 找出用户在用户数组中的下标
      let index = -1;
      for (let i in this.roomInfo.users) {
        let user = this.roomInfo.users[i]
        if (user.id == data.userId) {
          index = parseInt(i)
        }
      }
      // 删除用户数据
      this.roomInfo.users.splice(index, 1)
      // 隐藏预制体
      this.userComsMap[data.position].hide();
    })
    // 监听-用户离线
    globalThis.pinus.on('onUserOffline', (data: any) => {
      // {roomId: 207582, userId: '1000002', position: 1}
      console.log('用户离线', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 找出用户在用户数组中的下标
      let index = -1;
      for (let i in this.roomInfo.users) {
        let user = this.roomInfo.users[i]
        if (user.id == data.userId) {
          index = parseInt(i)
        }
      }
      // 显示离线图标
      this.userComsMap[data.position].showOffline()
      // 更改用户离线状态
      this.roomInfo.users[index].online = 0
    })
    // 监听-用户上线
    globalThis.pinus.on('onUserOnline', (data: any) => {
      console.log('用户上线', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 找出用户在用户数组中的下标
      let index = -1;
      for (let i in this.roomInfo.users) {
        let user = this.roomInfo.users[i]
        if (user.id == data.userId) {
          index = parseInt(i)
        }
      }
      // 更改用户离线状态
      this.roomInfo.users[index].online = 1
      // 隐藏离线图标
      this.userComsMap[data.position].hideOffline()
    })
    // 监听-准备
    globalThis.pinus.on('onUserReady', (data: any) => {
      console.log('有用户准备', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录用户准备
      this.getUserInfo(data.position).isReady = 1

      if (this.roomInfo.current == 0) {
        // 显示用户准备
        this.userComsMap[data.position].showReadyIcon()
      }
      else {
        // 自己已准备
        if (this.getUserInfo(this.index).isReady == 1) {
          this.userComsMap[data.position].showReadyIcon()
        }
      }
      // 如果是自己,隐藏准备按钮
      if (data.position == this.index) {
        if (this.roomInfo.current > 0) {
          for (let user of this.roomInfo.users) {
            this.userComsMap[user.position].reset(this.pokerSpriteFrames)
            if (user.isReady == 1) {
              this.userComsMap[user.position].showReadyIcon()
            }
          }
        }
        this.view['bottom/handle/readyBtns'].active = false
      }
    })
    // 监听-发牌
    globalThis.pinus.on('onDeal', (data: any) => {
      console.log('收到发牌消息', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      this.roomInfo.current += 1
      // 等待抢庄
      if (this.roomInfo.room.waysType == 1) {
        this.roomInfo.roomState = roomStatus.WAIT_ROB_DEALER
      }
      this.showHandleBtn()
      // 更改当前局数
      this.view['top/current_games'].getComponent(Label).string = `${data.current}/${[0, 6, 9, 12, 24][this.roomInfo.room.numType]}`
      // 重置用户
      for (let user of this.roomInfo.users) {
        this.userComsMap[user.position].reset(this.pokerSpriteFrames)
      }

      // 记录手牌、牌型
      let mine = this.getUserInfo(this.index)
      mine.cards = data.cards
      mine.cardModel = data.cardModel
      // 执行发牌
      // 已准备用户下标数组
      let readyPositions: Array<number> = data.readyPositions
      // 初始化牌堆
      let poker: Node = this.view['temp/allPoker'].getChildByName('poker_0')
      for (let i = 1; i <= readyPositions.length * 4; i++) {
        let node: Node = instantiate(poker);
        node.name = `ani_poker_${i}`
        this.node.addChild(node)
      }
      // 待发出去牌的下标 
      let index: number = 1;
      // 每人牌的数量
      for (let j = 0; j < 4; j++) {
        // 人数
        for (let i = 0; i < readyPositions.length; i++) {
          let poker: Node = this.node.getChildByName(`ani_poker_${index}`)
          // 把牌发到对应位置上
          let position: number = readyPositions[i]
          if (position != this.index) {
            poker.getComponent(UITransform).setContentSize(147, 200)
          }
          // 获取手牌世界坐标
          let worldPosition = this.userComsMap[position].pokerNodes[j + 1].getWorldPosition()
          // 记录temp,目的发完牌后显示手牌
          let tempStr = `${position}-${j + 1}-${i + 1}`
          poker.getChildByName('temp').getComponent(Label).string = tempStr
          tween()
            .delay(j * 0.02)
            .target(poker)
            .to(0.05, { worldPosition: worldPosition }, { 'easing': 'linear' })
            .call((target: Node) => {
              let str = target.getChildByName('temp').getComponent(Label).string
              let arr = str.split('-')
              // 播放发牌声音
              if (arr[1] == arr[2]) {
                APP.SoundMgr.playSound('fapai')
              }
              // 显示手牌
              this.userComsMap[arr[0]].pokerNodes[arr[1]].active = true
              // 销毁执行动画的牌
              target.destroy()
              /* if (readyPositions.length == i && j == 3) {
                target.parent.removeAllChildren()
              } */
            })
            .start()
          index++
        }
      }
      this.showHandleBtn()

      // 显示按钮
      if (GameData.userInfo.level >= 2) {
        this.view['change_btn'].active = true
      }
    })
    // 监听-抢庄倍数 
    globalThis.pinus.on('onRobDealer', (data: any) => {
      console.log('收到抢庄倍数消息', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录数据
      this.getUserInfo(data.position).robMultiple = data.multiple
      // 有自己隐藏按钮
      if (data.position == this.index) {
        this.view['bottom/handle/robDealerBtns'].active = false
      }
      // 播报语音
      if (data.position == this.index) {
        APP.SoundMgr.playSound(['', 'buqiang', 'erbeiqiangzhuang', 'sanbeiqiangzhuang', 'sibeiqiangzhuang'][data.multiple])
      }
      // 显示抢庄倍数
      this.userComsMap[data.position].showRobDealerMultiple(data.multiple)
    })
    // 监听-确定庄家
    globalThis.pinus.on('onFixDealer', (data: any) => {
      // {userId: 1000003, roomId: '274809', position: 0, positions: [0], maxValue: '4'}
      console.log('收到确认庄家消息', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.SELECT_MULTIPLE
      // 记录庄家下标
      this.roomInfo.dealerIndex = data.position
      // 记录庄家倍数
      this.getUserInfo(data.position).robMultiple = data.maxValue
      // 隐藏抢庄倍数
      for (let index in this.userComsMap) {
        this.userComsMap[index].hideRobDealerMultiple()
      }
      // 只有一人最高倍数直接显示
      if (data.positions.length == 1) {
        this.userComsMap[data.position].showDealerMultiple(data.maxValue)
        // 显示抢庄倍数、显示庄家图标
        this.userComsMap[data.position].showDealerMultiple(data.maxValue)
        this.userComsMap[data.position].showDealerIcon()
        this.userComsMap[data.position].showDealerBorder()
        return;
      }
      // 庄家在数组中的下标
      let index: number = 0
      let maxArr: Array<number> = data.positions
      for (let i: number = 0; i < maxArr.length; i++) {
        if (maxArr[i] == data.position) {
          index = i
        }
      }
      // 10次动画次数
      let animNum: number = 10
      // 余数
      let remainder: number = animNum % maxArr.length
      // 动画起始位置数组下标
      let startIndex: number = index;
      if (remainder > 0) {
        startIndex = (maxArr.length - remainder + index) % maxArr.length
      }
      // 执行动画
      for (let i = 0; i <= animNum; i++) {
        let tempIndex = (startIndex + i) % maxArr.length
        setTimeout((i: any, position: any) => {
          APP.SoundMgr.playSound('tiaozhuang')
          this.userComsMap[position].showDealerBorder()
          APP.SoundMgr.playSoundOneShot
          setTimeout((i: any, position: any) => {
            if (i != animNum) {
              this.userComsMap[position].hideDealerBorder()
            }
            else {
              // 显示抢庄倍数
              this.userComsMap[position].showDealerMultiple(this.getUserInfo(position).robMultiple)
              // 显示庄家图标
              this.userComsMap[position].showDealerIcon()
            }
          }, 100, i, position)
        }, 100 * i, i, maxArr[tempIndex])
      }
    })
    // 监听-开始选择倍数
    globalThis.pinus.on('onBeginMultiple', (data: any) => {
      console.log('开始选择倍数阶段', data);
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.SELECT_MULTIPLE
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.SELECT_MULTIPLE
      this.showHandleBtn()
    })
    // 监听-选择倍数
    globalThis.pinus.on('onSelectMultiple', (data: any) => {
      console.log('收到选择倍数', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录数据
      this.getUserInfo(data.position).multiple = data.multiple
      // 是自己隐藏按钮
      if (data.position == this.index) {
        this.view['bottom/handle/multipleBtns'].active = false
      }
      // 播报语音
      if (data.position == this.index) {
        APP.SoundMgr.playSound(['', 'yibei', 'erbei', 'sanbei', '', 'wubei'][data.multiple])
      }
      // 显示选择加倍值
      this.userComsMap[data.position].showMultiple(data.multiple)
    })
    // 监听-开始选择加倍
    globalThis.pinus.on('onBeginDouble', (data: any) => {
      console.log('开始加倍阶段', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.WAIT_DOUBLE
      this.showHandleBtn()
    })
    // 监听-加倍 
    globalThis.pinus.on('onSelectDouble', (data: any) => {
      console.log('收到加倍数据', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录数据
      this.getUserInfo(data.position).isDouble = data.double
      // 是自己隐藏按钮
      if (data.position == this.index) {
        this.view['bottom/handle/doubleBtns'].active = false
      }
      // TODO 播放语音
      // 显示加倍标识
      this.userComsMap[data.position].showDouble(data.double)
    })
    // 监听-开始组装牌
    globalThis.pinus.on('onBeginMake', (data: any) => {
      console.log('开始组装牌阶段', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.MAKE_POKER
      /* // 记录手牌、牌型
      let mine = this.getUserInfo(this.index)
      mine.cards = data.cards
      mine.cardModel = data.cardModel
      // 在扑克牌上记录自己的值
      for (let i: number = 1; i <= 4; i++) {
        this.pokerNodes[i].getChildByName('value').getComponent(Label).string = data.cards[(i - 1)]
      } */
      this.showHandleBtn()
    })
    // 监听-组装牌结果
    globalThis.pinus.on('onMake', (data: any) => {
      // {userId: 1000001, position: 0, handle: 1, cards: [13, 20, 48, 3]}
      console.log('收到组装牌结果', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录数据
      let user = this.getUserInfo(data.position)
      user.selectHandle = data.handle
      user.cards = data.cards
      // 隐藏按钮
      if (data.position == this.index) {
        this.view['make_panel/left'].removeAllChildren()
        this.view['make_panel/right'].removeAllChildren()
        this.view['make_panel'].active = false
        this.view['bottom/handle/selectHandles'].active = false
        for (let i: number = 1; i <= 4; i++) {
          this.pokerNodes[i].active = true
        }
        this.userComsMap[user.position].setPokerValue(data.cards, this.pokerSpriteFrames)
      }
      // TODO ts
      if (GameData.userInfo.level >= 1) {
        this.userComsMap[user.position].setPokerValue(data.cards, this.pokerSpriteFrames)
      }
      // 播报语音
      switch (data.handle) {
        case 1:
          if (this.roomInfo.dealerIndex == data.position) {
            APP.SoundMgr.playSound('sapu')
          }
          else {
            APP.SoundMgr.playSound('liangpai')
          }
          break;
        case 8:
          APP.SoundMgr.playSound('mipai')
          break;
        case 11:
          APP.SoundMgr.playSound('qianggong')
          break;
        case 12:
          APP.SoundMgr.playSound('menpei')
          break;
        case 13:
          APP.SoundMgr.playSound('shuiyu')
          break;
        case 14:
          APP.SoundMgr.playSound('shuiyutianxia')
          break;
      }
      // 将牌分扑
      this.userComsMap[data.position].separatePoker()
      // 显示操作
      this.userComsMap[data.position].showHandle(data.handle, this.handleSpriteFrames)
      // 水鱼、水鱼天下直接亮牌
      if (data.handle == 13 || data.handle == 14) {
        this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
      }
      // 我是庄家
      if (this.roomInfo.dealerIndex == this.index) {
        // 我自己撒扑了
        if (this.roomInfo.dealerIndex == data.position) {
          // 将已选择操作用户的牌显示出来
          for (let user of this.roomInfo.users) {
            if (user.position == this.roomInfo.dealerIndex) {
              continue
            }
            // 撒扑、强攻显示,密牌在选择开了后可以开 
            if (user.selectHandle == 1 || user.selectHandle == 11) {
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
        // 其他玩家选择操作
        else {
          // 如果自己已撒扑,将玩家的牌亮开
          if (this.getUserInfo(this.index).selectHandle != 0) {
            // 撒扑、强攻显示,密牌在选择开了后可以开 
            if (user.selectHandle == 1 || user.selectHandle == 11) {
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
      }
      // 我非庄家
      else {
        // 收到庄家撒扑
        if (this.roomInfo.dealerIndex == data.position) {
          // 将其他玩家的牌亮开
          for (let user of this.roomInfo.users) {
            if (user.position == this.roomInfo.dealerIndex) {
              continue
            }
            // 撒扑、强攻显示
            if (user.selectHandle == 1 || user.selectHandle == 11) {
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
        // 收到其他玩家的操作
        else {
          // 庄家已撒扑
          if (this.getUserInfo(this.roomInfo.dealerIndex).selectHandle != 0) {
            // 撒扑、强攻显示
            if (user.selectHandle == 1 || user.selectHandle == 11) {
              this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
            }
          }
        }
      }
    })
    // 监听-庄家开始操作闲家
    globalThis.pinus.on('onDealerHandle', (data: any) => {
      // {roomId: 379930, dealerPosition: 0, playerPosition: 2}
      console.log('庄家开始操作闲家', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录被处理玩家下标
      this.roomInfo.room.handlePosition = data.playerPosition
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.DEALER_HANDLE
      this.showHandleBtn()
      // 隐藏所有被处理头像框
      for (let index in this.userComsMap) {
        this.userComsMap[index].hideHandledBorder()
      }
      // 显示正在被处理玩家的头像框
      this.userComsMap[data.playerPosition].showHandledBorder()
    })
    // 监听-庄家操作闲家结果
    globalThis.pinus.on('onDealerHandleRes', (data: any) => {
      // {roomId: 379930, dealerPosition: 0, playerPosition: 1, handle: 1}
      console.log('庄家操作闲家结果', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录被处理玩家下标
      this.roomInfo.users[data.playerPosition].handle1 = data.handle
      // 如果我是庄家
      if (data.dealerPosition == this.index) {
        this.view['bottom/handle/dealerHandle_1'].active = false
        this.view['bottom/handle/dealerHandle_2'].active = false
        // 选择开,亮开牌
        if (data.handle == 10) {
          this.userComsMap[data.playerPosition].setPokerValue(this.roomInfo.users[data.playerPosition].cards, this.pokerSpriteFrames)
        }
      }
      // 我是被操作的人
      if (data.playerPosition == this.index) {
        // 庄家叫走,显示反操作按钮
        if (data.handle == 2) {
          this.view['bottom/handle/playerHandle_1'].active = true
        }
        // 庄家叫杀
        else if (data.handle == 5) {
          this.view['bottom/handle/playerHandle_2'].active = true
        }
      }
      // 显示庄家的操作
      this.userComsMap[data.playerPosition].showHandle(data.handle, this.handleSpriteFrames)
      // 播报语音
      switch (data.handle) {
        // 走
        case 2:
          APP.SoundMgr.playSound('zou')
          break;
        // 杀
        case 5:
          APP.SoundMgr.playSound('sha')
          break;
        // 认
        case 9:
          APP.SoundMgr.playSound('ren')
          break;
        // 开
        case 10:
          APP.SoundMgr.playSound('kai')
          break;
      }
    })
    // 监听-闲家操作
    globalThis.pinus.on('onPlayerHandle', (data: any) => {
      console.log('庄家操作闲家结果', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 记录数据
      this.roomInfo.users[data.position].handle2 = data.handle
      // 更改房间状态
      this.roomInfo.roomState = roomStatus.PLAYER_HANDLE
      // 自己
      if (data.position == this.index) {
        this.view['bottom/handle/playerHandle_1'].active = false
        this.view['bottom/handle/playerHandle_2'].active = false
      }
      // 显示庄家的操作
      this.userComsMap[data.position].showHandle(data.handle, this.handleSpriteFrames)
      // 播报语音
      if (data.handle == 3 || data.handle == 6) {
        APP.SoundMgr.playSound('xin')
      }
      else if (data.handle == 4 || data.handle == 7) {
        APP.SoundMgr.playSound('fan')
      }
    })
    // 监听-结算
    globalThis.pinus.on('onResult', (data: any) => {
      console.log('收到结算', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 显示庄家牌
      let dealerIndex = this.roomInfo.dealerIndex
      this.userComsMap[dealerIndex].setPokerValue(this.getUserInfo(dealerIndex).cards, this.pokerSpriteFrames)
      for (let key in data.result) {
        // 记录数据
        let item = data.result[key]
        let user = this.getUserInfo(parseInt(key))
        user.score = item.score
        // 显示输赢
        this.userComsMap[key].showWinOrLoseScore(item)
      }
      // 播放输赢动画
      if (this.getUserInfo(this.index).isReady == 1) {
        this.playWinLoseAni(data.result[this.index].getScore)
      }
      // 金币流动
      let winArr: Array<number> = []
      let loseArr: Array<number> = []
      for (let key in data.result) {
        if (this.roomInfo.dealerIndex == key) {
          continue
        }
        let item = data.result[key]
        if (item.getScore > 0) {
          winArr.push(parseInt(key))
        }
        else if (item.getScore < 0) {
          loseArr.push(parseInt(key))
        }
      }
      // 庄家的位置
      let dealerWp: Vec3 = this.prefabMap[this.roomInfo.dealerIndex].getChildByName('user_info').getChildByName('avatar').getWorldPosition()
      // 先执行输的
      for (let position of loseArr) {
        let wp: Vec3 = this.userComsMap[position].scoreNode.getWorldPosition()
        // 起点在闲家
        let dif = new Vec2((dealerWp.x - wp.x) * 2, (dealerWp.y - wp.y) * 2)
        let jbNode: Node = instantiate(this.view['temp/jinbi'])
        this.node.addChild(jbNode)
        jbNode.setWorldPosition(wp)
        jbNode.getComponent(ParticleSystem2D).gravity = dif
        jbNode.getComponent(ParticleSystem2D).autoRemoveOnFinish = true
        this.node.addChild(jbNode)
        APP.SoundMgr.playSound('jinbiliudong')
      }
      // 再执行赢的
      setTimeout(() => {
        for (let position of winArr) {
          // 起点在庄家
          let wp: Vec3 = this.userComsMap[position].scoreNode.getWorldPosition()
          let dif = new Vec2((wp.x - dealerWp.x) * 2, (wp.y - dealerWp.y) * 2)
          let jbNode: Node = instantiate(this.view['temp/jinbi'])
          this.node.addChild(jbNode)
          jbNode.setWorldPosition(dealerWp)
          jbNode.getComponent(ParticleSystem2D).gravity = dif
          jbNode.getComponent(ParticleSystem2D).autoRemoveOnFinish = true
          this.node.addChild(jbNode)
          APP.SoundMgr.playSound('jinbiliudong')
        }
      }, loseArr.length == 0 ? 0 : 1000)
      // 重置玩家数据
      for (let user of this.roomInfo.users) {
        user.isReady = 2;
        user.robMultiple = 0;
        user.multiple = 0;
        user.isDouble = 2;
        user.cards = [];
        user.cardModel = 0;
        user.selectHandle = 0;
        user.handle1 = 0;
        user.handle2 = 0;
      }
      let times: number = 0;
      if (winArr.length > 0) {
        times += 1000
      }
      if (loseArr.length > 0) {
        times += 1000
      }
      // 单局结算
      if (!data.end) {
        this.roomInfo.roomState = roomStatus.WAIT_READY
        // 显示准备按钮
        setTimeout(() => {
          this.showHandleBtn()
        }, times)
      }
      // 总结算
      else {
        this.roomInfo.roomState = roomStatus.ENDED
        this.renderClear(times)
      }
    })
    // 监听-聊天
    globalThis.pinus.on('onChatMsg', (data: any) => {
      console.log('收到聊天', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      // 显示聊天
      this.userComsMap[data.position].showChatMsg(data)
    })
    // 监听-解散
    globalThis.pinus.on('onDismiss', (data: any) => {
      console.log('收到解散消息', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      APP.UIMgr.showAlert('房间已解散，请离开房间！', () => {
        globalThis.wx.closeWindow()
      })
    })
    // 监听-详情
    globalThis.pinus.on('onDetail', (data: any) => {
      console.log('收到详情', data);
      if (this.roomInfo.roomId != data.roomId) {
        return;
      }
      for (let user of data.users) {
        this.userComsMap[user.position].setPokerValue(user.cards, this.pokerSpriteFrames)
      }
      // TODO
      if (!data.cards) {
        return
      }
      // 清空已选 
      for (let node of this.view['panel_change/content/selected'].children) {
        node.destroy()
      }
      let temp: Node = instantiate(this.view['panel_change/content/pokers'].children[0])
      // 先清空
      for (let node of this.view['panel_change/content/pokers'].children) {
        node.destroy()
      }
      data.cards.sort((v1: number, v2: number) => v1 - v2)
      for (let cards of data.cards) {
        let node: Node = instantiate(temp)
        node.children[0].getComponent(Label).string = `${cards}`
        node.getComponent(Sprite).spriteFrame = this.pokerSpriteFrames[cards]
        this.view['panel_change/content/pokers'].addChild(node)
        node.on('click', (target: any) => {
          let n: Node = target.node
          console.log(n.parent.name);
          if (n.parent.name == 'pokers') {
            n.parent = this.view['panel_change/content/selected']
          }
          else {
            n.parent = this.view['panel_change/content/pokers']
          }
        }, this)
      }
    })
  }
  // 移除事件监听 
  private removeEventListener() {

  }
  // 渲染结算页面
  async renderClear(times: number) {
    // 房间号
    this.view['panel_clear/room_id'].getComponent(Label).string = `房间号：${this.roomInfo.roomId}`
    // 局数
    this.view['panel_clear/num'].getComponent(Label).string = `${[0, 6, 9, 12, 24][this.roomInfo.room.numType]}局`
    // 创建时间
    this.view['panel_clear/date'].getComponent(Label).string = Tools.formatDate('YYYY-mm-dd HH:MM', new Date())
    // 用户列表
    let content: Node = this.view['panel_clear/content']
    // 结算页用户item
    let item: Node = content.children[0]
    content.removeAllChildren()
    let users = this.roomInfo.users
    users.sort((item1: any, item2: any) => item2.score - item1.score)
    for (let i: number = 0; i < users.length; i++) {
      let user = users[i]
      let node: Node = instantiate(item)
      if (i == 0) {
        node.getChildByName('clear_top_1').active = true
      }
      else if (i == 1) {
        node.getChildByName('clear_top_2').active = true
      }
      else if (i == 2) {
        node.getChildByName('clear_top_3').active = true
      }
      let avatarAsset: ImageAsset = await APP.ResMgr.loadRemote(user.avatar) as ImageAsset
      node.getChildByPath('avatar_group/mask/pic').getComponent(Sprite).spriteFrame = SpriteFrame.createWithImage(avatarAsset)
      node.getChildByName('name').getComponent(Label).string = user.name
      if (user.score >= 0) {
        node.getChildByName('win_score').getComponent(Label).string = `+${user.score}`
        node.getChildByName('win_score').active = true
      }
      else {
        node.getChildByName('lose_score').getComponent(Label).string = ` ${user.score}`
        node.getChildByName('lose_score').active = true
      }
      content.addChild(node)
    }
    setTimeout(() => {
      this.openClear()
    }, times + 1000)
  }
  // 打开结算页面
  async openClear() {
    this.view['panel_clear'].active = true
    this.view['panel_clear'].getComponent(Widget).updateAlignment()
    this.updateAlignment(this.view['panel_clear'])
    let base64Data = await CaptureHelper.captureFullScreenToImage()
    this.view['panel_clear'].active = false

    let gameDiv = document.getElementById('Cocos3dGameContainer')
    let popup = document.createElement('div')
    popup.setAttribute('style', `
      width: 100%;
      height: 100%;
      position: absolute;
      left: 0;
      top: 0;
      display: flex;
      justify-content: center;
      align-items: center;
    `)
    let img = document.createElement('img')
    img.id = 'clearImg'
    img.src = base64Data
    img.setAttribute('style', `
      width: 0; 
      height: 0;
      transition: width 0.5s, height 0.5s;
    `)
    popup.appendChild(img)
    // 返回按钮
    let back = document.createElement('img')
    back.src = ''
    back.setAttribute('style', `
      position: absolute;
      width: 6%;
      left: 0;
      top: 5%;
      display: none;
    `)
    back.addEventListener('click', () => {
      //跳转到网站首页
      app
    })
    popup.appendChild(back)

    gameDiv.appendChild(popup)
    img.onload = () => {
      img.style.width = '100%'
      img.style.height = '100%'
      // 显示返回按钮
      setTimeout(() => {
        back.style.display = 'block'
      }, 500);
    }
  }
  // 刷新widget/layout
  private updateAlignment(root: any) {
    for (let i = 0; i < root.children.length; i++) {
      let node: Node = root.children[i]
      if (node.getComponent(Widget)) {
        node.getComponent(Widget).updateAlignment()
      }
      if (node.getComponent(Layout)) {
        node.getComponent(Layout).updateLayout()
      }
      this.updateAlignment(node)
    }
  }
}

export enum roomStatus {
  // 等待准备
  WAIT_READY = 1,
  // 等待抢庄-前提确定庄的模式为抢庄
  WAIT_ROB_DEALER = 2,
  // 选择倍数
  SELECT_MULTIPLE = 3,
  // 等待加倍
  WAIT_DOUBLE = 4,
  // 组装牌-选择撒扑、密牌、强攻、闷赔、水鱼、水鱼天下
  MAKE_POKER = 5,
  // 庄家操作闲家
  DEALER_HANDLE = 6,
  // 闲家操作-反、信
  PLAYER_HANDLE = 7,
  // 结算中
  CLEARING = 8,
  // 已结束
  ENDED = 9,
  // 已解散
  DISMISS = 10
}