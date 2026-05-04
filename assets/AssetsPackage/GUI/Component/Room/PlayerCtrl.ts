import { _decorator, Component, Node, Label, ImageAsset, Sprite, SpriteFrame, assetManager, Vec3, NodeActivator, tween, sp } from 'cc';
import APP from '../../../../Scripts/Framework/Managers/APP';
import GameData from '../../../../Scripts/Game/Utils/GameData';
import Tools from '../../../../Scripts/Game/Utils/Tools';
const { ccclass, property } = _decorator;
/**
 * 玩家控制类
 */
@ccclass('PlayerCtrl')
export class PlayerCtrl extends Component {

  // 玩家组件在屏幕上摆放的固定位置 0-自己 1-左边 2-上边 3-右边
  @property
  private fixedSeat: number = -1;

  private view: any = {}
  // 用户信息
  public user: any = null;
  // 全量扑克SpriteFrame
  public pokerSpriteFrames: any = {}

  // 手牌node数组
  public pokerNodes: any = {}
  // 手牌未分扑本地坐标
  public normalPositions: any = {}
  // 手牌已分扑本地坐标
  public openedPositoins: any = {}
  // 积分组件,金币流动使用
  public scoreNode: Node;

  public loadAllNodeInView(root: Node, path: string) {
    for (let i = 0; i < root.children.length; i++) {
      this.view[path + root.children[i].name] = root.children[i];
      this.loadAllNodeInView(root.children[i], path + root.children[i].name + "/");
    }
  }

  onLoad() {
    this.node.active = false;
    this.loadAllNodeInView(this.node, '')
    // 获取扑克Node、未分扑本地坐标、已分扑本地坐标
    this.getPosition()
  }

  // 获取扑克Node、未分扑本地坐标、已分扑本地坐标
  private getPosition() {
    this.scoreNode = this.view['user_info/score_bg']
    // 手牌node赋值、世界坐标
    for (let i: number = 0; i < 4; i++) {
      let index = i + 1
      let poker: Node;
      // 自己
      if (this.fixedSeat == 0) {
        poker = this.node.parent.getChildByName('bottom').getChildByName(`poker_${index}`)
      }
      // 左、上、右
      else {
        poker = this.view[`content/poker_${index}`]
      }
      // 节点
      this.pokerNodes[index] = poker
    }

    // 扑克未分扑、已分扑位置
    if (this.fixedSeat == 0) {
      // 未分扑
      this.normalPositions[1] = new Vec3(-270, 285, 0)
      this.normalPositions[2] = new Vec3(-90, 285, 0)
      this.normalPositions[3] = new Vec3(90, 285, 0)
      this.normalPositions[4] = new Vec3(270, 285, 0)
      // 已分扑
      this.openedPositoins[1] = new Vec3(-270, 285, 0)
      this.openedPositoins[2] = new Vec3(-150, 285, 0)
      this.openedPositoins[3] = new Vec3(150, 285, 0)
      this.openedPositoins[4] = new Vec3(270, 285, 0)
    }
    // 左边位置
    else if (this.fixedSeat == 1) {
      // 未分扑
      this.normalPositions[1] = new Vec3(55, -3, 0)
      this.normalPositions[2] = new Vec3(115, -3, 0)
      this.normalPositions[3] = new Vec3(175, -3, 0)
      this.normalPositions[4] = new Vec3(235, -3, 0)
      // 已分扑
      this.openedPositoins[1] = new Vec3(55, -3, 0)
      this.openedPositoins[2] = new Vec3(115, -3, 0)
      this.openedPositoins[3] = new Vec3(195, -3, 0)
      this.openedPositoins[4] = new Vec3(255, -3, 0)
    }
    // 上边位置
    else if (this.fixedSeat == 2) {
      // 未分扑
      this.normalPositions[1] = new Vec3(-90, -3, 0)
      this.normalPositions[2] = new Vec3(-30, -3, 0)
      this.normalPositions[3] = new Vec3(30, -3, 0)
      this.normalPositions[4] = new Vec3(90, -3, 0)
      // 已分扑
      this.openedPositoins[1] = new Vec3(-100, -3, 0)
      this.openedPositoins[2] = new Vec3(-40, -3, 0)
      this.openedPositoins[3] = new Vec3(40, -3, 0)
      this.openedPositoins[4] = new Vec3(100, -3, 0)
    }
    // 右边位置
    else if (this.fixedSeat == 3) {
      // 未分扑
      this.normalPositions[1] = new Vec3(-235, -3, 0)
      this.normalPositions[2] = new Vec3(-175, -3, 0)
      this.normalPositions[3] = new Vec3(-115, -3, 0)
      this.normalPositions[4] = new Vec3(-55, -3, 0)
      // 已分扑
      this.openedPositoins[1] = new Vec3(-255, -3, 0)
      this.openedPositoins[2] = new Vec3(-195, -3, 0)
      this.openedPositoins[3] = new Vec3(-115, -3, 0)
      this.openedPositoins[4] = new Vec3(-55, -3, 0)
    }
  } 
  // 显示组件
  public show(status: number) {
    // 头像
    APP.ResMgr.loadRemote(this.user.avatar).then((asset: ImageAsset) => {
      this.view['user_info/avatar/pic'].getComponent(Sprite).spriteFrame = SpriteFrame.createWithImage(asset);
    })
    // 名称
    this.view['user_info/name'].getComponent(Label).string = Tools.formatName(this.user.name, 5)
    // 积分
    this.view['user_info/score_bg/score'].getComponent(Label).string = this.user.score || '0'
    /* // 等待准备
    if (status == 1) {
      // 显示用户准备icon
      if (this.user.isReady == 1) {
        this.view['content/ready_icon'].active = true
      }
    } */
    // 显示组件
    this.node.active = true
  }
  // 隐藏组件
  public hide() {
    this.node.active = false
  }
  // 重置组件
  public reset(pokerArr: any) {
    // 隐藏准备icon
    this.hideReadyIcon()
    // 隐藏抢庄倍数
    this.hideRobDealerMultiple()
    // 隐藏庄家头像框
    this.hideDealerBorder()
    // 隐藏被处理玩家头像框
    this.hideHandledBorder()
    // 隐藏庄家图片
    this.hideDealerIcon()
    // 隐藏选择倍数值
    this.hideMultiple()
    // 隐藏加倍
    this.hideDouble()
    // 渲染扑克扑-背面
    this.setPokerValue([0, 0, 0, 0], pokerArr)
    // 隐藏扑克
    this.hidePoker()
    // 重置扑克位置
    this.resetPoker()
    // 隐藏操作
    this.hideHandle()
    // 隐藏输赢分数
    this.hideWinOrLoseScore()
  }
  // 显示准备图标
  public showReadyIcon() {
    this.view['content/ready_icon'].active = true
  }
  public hideReadyIcon() {
    this.view['content/ready_icon'].active = false
  }
  // 显示抢庄倍数 
  public showRobDealerMultiple(value: any) {
    this.view['content/echo_multiple/Label'].getComponent(Label).string = `X${value}`
    this.view['content/echo_multiple'].active = true
  }
  // 隐藏抢庄倍数
  public hideRobDealerMultiple() {
    this.view['content/echo_multiple'].active = false
  }
  // 显示庄家倍数
  public showDealerMultiple(value: any) { 
    this.view['content/echo_multiple/Label'].getComponent(Label).string = `X${value}`
    this.view['content/echo_multiple'].active = true
  }
  // 显示庄家头像框
  public showDealerBorder() {
    this.view['user_info/avatar/avatar_border_2'].active = true
  }
  // 隐藏庄家头像框
  public hideDealerBorder() {
    this.view['user_info/avatar/avatar_border_2'].active = false
  }
  // 显示被处理玩家头像框
  public showHandledBorder() {
    this.view['user_info/avatar/avatar_border_3'].active = true
  }
  // 隐藏被处理玩家头像框
  public hideHandledBorder() {
    this.view['user_info/avatar/avatar_border_3'].active = false
  }
  // 显示庄家图片
  public showDealerIcon() {
    this.view['user_info/dealer_icon'].active = true
  }
  // 隐藏庄家图片
  public hideDealerIcon() {
    this.view['user_info/dealer_icon'].active = false
  }
  // 显示选择倍数值
  public showMultiple(value: number) {
    this.view['content/echo_multiple/Label'].getComponent(Label).string = `X${value}`
    this.view['content/echo_multiple'].active = true
  }
  // 隐藏选择倍数值
  public hideMultiple() {
    this.view['content/echo_multiple'].active = false
  }
  // 显示加倍
  public showDouble(value: number) {
    if (value == 1) {
      this.view['content/echo_double'].active = true
    }
  }
  // 隐藏加倍
  public hideDouble() {
    this.view['content/echo_double'].active = false
  }

  // 渲染扑克扑
  public setPokerValue(ids: any, pokerArr: any) {
    let arr = []
    for (let item of ids) {
      arr.push(pokerArr[item])
    }
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].getComponent(Sprite).spriteFrame = arr[(i - 1)]
    }
  }
  // 显示扑克
  public showPoker() {
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].active = true
    }
  }
  // 隐藏扑克
  public hidePoker() {
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].active = false
    }
  }
  // 将扑克分扑
  public separatePoker() {
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].setPosition(this.openedPositoins[i])
    }
  }
  // 重置扑克
  public resetPoker() {
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].setPosition(this.normalPositions[i])
    }
  }
  /* public resetPoker(icon: SpriteFrame) {
    for (let i: number = 1; i <= 4; i++) {
      this.pokerNodes[i].getComponent(Sprite).spriteFrame = icon
      this.pokerNodes[i].setPosition(this.normalPositions[i])
    }
  } */
  // 显示操作
  public showHandle(handle: number, handleIcons: any) {
    // 撒扑
    if (handle == 1) {
      return
    }
    // 水鱼、水鱼天下：中间显示图标（和强攻/闷赔一样的位置和动画）
    else {
      let node: Node;
      // 走、杀、闷牌显示左边
      if ([2, 5, 8].indexOf(handle) > -1) {
        node = this.view['content/handle_show_left']
      }
      // 走-信、走-反、杀-信、杀-反、认、开显示右边
      else if ([3, 4, 6, 7, 9, 10].indexOf(handle) > -1) {
        node = this.view['content/handle_show_right']
      }
      // 强攻、闷赔、水鱼、水鱼天下显示中间
      else if ([11, 12, 13, 14].indexOf(handle) > -1) {
        node = this.view['content/handle_show_center']
      }
      if (handleIcons[handle]) {
        node.getComponent(Sprite).spriteFrame = handleIcons[handle]
      }
      node.setScale(new Vec3(1.5, 1.5, 1))
      node.active = true
      tween()
        .target(node)
        .to(0.1, { scale: new Vec3(1, 1, 1) }, { easing: 'linear' })
        .start()
    }
  }
  // 隐藏操作
  public hideHandle() {
    this.view['content/shuiyu_icon'].active = false
    this.view['content/shuiyutianxia_icon'].active = false
    this.view['content/handle_show_left'].active = false
    this.view['content/handle_show_right'].active = false
    this.view['content/handle_show_center'].active = false
  }

  // 显示输赢分数
  public showWinOrLoseScore(result: any) {
    if (result.getScore >= 0) {
      this.view['content/win_score'].getComponent(Label).string = `+${result.getScore}`
      this.view['content/win_score'].active = true
    }
    else {
      this.view['content/lose_score'].getComponent(Label).string = result.getScore.toString()
      this.view['content/lose_score'].active = true
    }
    this.view['user_info/score_bg/score'].getComponent(Label).string = `${result.score}`
  }
  // 隐藏输赢分数
  public hideWinOrLoseScore() {
    this.view['content/win_score'].active = false
    this.view['content/lose_score'].active = false
  }
  // 显示聊天内容
  public showChatMsg(result: any) {
    // 文字
    if (result.type == 0) {
      // 播放语音
      APP.SoundMgr.playSound(`chat_msg_${result.id}`)
      this.view['content/chat_msg/Label'].getComponent(Label).string = GameData.getChatMessageById(result.id).message
      this.view['content/chat_msg'].active = true
      // 2秒后关闭
      setTimeout(() => {
        this.view['content/chat_msg'].active = false
      }, 2000);
    }
    // 表情
    else {
      let node: Node = this.view[`content/biaoqing/skeleton_${result.id + 1}`]
      let ani: sp.Skeleton = node.getComponent(sp.Skeleton)
      node.active = true
      let track = ani.setAnimation(0, 'animation', false)
      if (track) {
        // 注册动画的结束回调
        ani.setCompleteListener(() => {
          node.active = false
          ani.animation = ''
        })
      }
    }
  }
  // 显示用户离线
  public showOffline() {
    this.view['user_info/avatar/offline_icon'].active = true
  }
  // 隐藏用户离线
  public hideOffline() {
    this.view['user_info/avatar/offline_icon'].active = false
  }
} 