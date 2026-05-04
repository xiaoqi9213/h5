import { _decorator, Component, Node, Widget, Tween, ToggleContainer, ToggleComponent, Label, Toggle, Sprite, ImageAsset, SpriteFrame, assetManager, Color } from 'cc';
import { SliderCtrl } from '../../../AssetsPackage/GUI/Component/Slider/SliderCtrl';
import APP from '../../Framework/Managers/APP';
import { SoundMgr } from '../../Framework/Managers/SoundMgr';
import RoomProxy from '../ServerProxy/RoomProxy';
const { ccclass, property } = _decorator;

import { UICtrl } from "./../../Framework/Managers/UICtrl";
import { Utils } from '../../Framework/Utils/Utils';

@ccclass('CreateRoomUICtrl')
export class CreateRoomUICtrl extends UICtrl {

  // 选择了那种倍数，内置2种或自定义
  private optionType: number = 1;
  // 操作的倍数 [强攻, 反, 闷开, 闷认, 水鱼, 水鱼天下]
  private options: Array<number> = [2, 2, 3, 2, 4, 8];
  // 来源 1-大厅 2-酒馆
  public originType: number = 1
  // 酒馆id
  public houseId: number = 0

  onLoad(): void {
    super.onLoad();
    // 动态加载新背景图
    this.loadBgImage()
    // 美化UI组件
    this.beautifyUI()
    this.echoRule()
    this.onClick()
  }

  /** 美化UI组件 - 国风暖色设计 */
  private beautifyUI() {
    this.beautifyPanelBg()
    this.beautifyTopTabs()
    this.beautifyCheckboxes()
    this.beautifySliders()
    this.beautifyButtons()
    this.beautifySectionTitles()
    this.beautifyMisc()
  }

  /** 面板背景 - 米黄色暖调 */
  private beautifyPanelBg() {
    // 主内容区背景
    const bg = this.view['panel/bg']
    if (bg) {
      const sp = bg.getComponent(Sprite)
      if (sp) sp.color = new Color(245, 225, 185, 255)
    }
    // 抢庄背景条 - 浅橙色木纹感
    const robBg = this.view['panel/content/rob_bg']
    if (robBg) {
      const sp = robBg.getComponent(Sprite)
      if (sp) sp.color = new Color(235, 190, 120, 255)
    }
    // 分隔线 - 暖色细线
    const splitLine = this.view['panel/content/split_line']
    if (splitLine) {
      const sp = splitLine.getComponent(Sprite)
      if (sp) sp.color = new Color(210, 170, 100, 255)
    }
    // 底部背景条
    const bottomBg = this.view['panel/bottom/bottom_bg']
    if (bottomBg) {
      const sp = bottomBg.getComponent(Sprite)
      if (sp) sp.color = new Color(200, 120, 40, 255)
    }
    const bottomBg2 = this.view['panel/bottom/bottom_bg-001']
    if (bottomBg2) {
      const sp = bottomBg2.getComponent(Sprite)
      if (sp) sp.color = new Color(220, 150, 50, 255)
    }
  }

  /** 顶部模式标签 - 圆角药丸形，选中亮橙/未选深棕 */
  private beautifyTopTabs() {
    const robToggles = [
      'panel/content/rob/Toggle1',
      'panel/content/rob/Toggle2',
      'panel/content/rob/Toggle3'
    ]
    for (const path of robToggles) {
      const node = this.view[path]
      if (!node) continue
      // 未选中状态 - 深棕色背景
      const sp = node.getComponent(Sprite)
      if (sp) {
        sp.color = new Color(110, 65, 30, 255)
        sp.sizeMode = 0
      }
      // 未选中文字 - 白色
      const lb = node.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(220, 220, 220, 255); lc.isBold = true }
      }
      // 选中状态 - 亮橙色背景
      const ck = node.getChildByName('Checkmark')
      if (ck) {
        const ckSp = ck.getComponent(Sprite)
        if (ckSp) ckSp.color = new Color(230, 130, 40, 255)
        const cl = ck.getChildByName('Label')
        if (cl) {
          const cc = cl.getComponent(Label)
          if (cc) { cc.color = new Color(255, 255, 255, 255); cc.isBold = true }
        }
      }
    }
  }

  /** 勾选框 - 灰色方块/绿色对勾，黑色文字 */
  private beautifyCheckboxes() {
    const chkToggles = [
      'panel/content/multiple/Toggle1',
      'panel/content/multiple/Toggle2',
      'panel/content/multiple/Toggle3',
      'panel/content/double_model/ToggleGroup/Toggle1',
      'panel/content/double_model/ToggleGroup/Toggle2',
      'panel/content/nums/ToggleGroup/Toggle1',
      'panel/content/nums/ToggleGroup/Toggle2',
      'panel/content/games/ToggleGroup/Toggle1',
      'panel/content/games/ToggleGroup/Toggle2',
      'panel/content/games/ToggleGroup/Toggle3',
      'panel/content/games/ToggleGroup/Toggle4'
    ]
    for (const path of chkToggles) {
      const node = this.view[path]
      if (!node) continue
      // 未勾选 - 灰色方块
      const cn = node.getChildByName('check_normal')
      if (cn) {
        const sp = cn.getComponent(Sprite)
        if (sp) sp.color = new Color(190, 190, 190, 255)
      }
      // 已勾选 - 绿色对勾
      const ck = node.getChildByName('Checkmark')
      if (ck) {
        const sp = ck.getComponent(Sprite)
        if (sp) sp.color = new Color(60, 180, 80, 255)
      }
      // 文字 - 黑色
      const lb = node.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(40, 40, 40, 255); lc.isBold = true }
      }
    }

    // 好友加入标签 - 棕色文字
    const af = this.view['panel/content/allow_friend']
    if (af) {
      const afl = af.getChildByName('Label')
      if (afl) {
        const aflc = afl.getComponent(Label)
        if (aflc) aflc.color = new Color(120, 70, 30, 255)
      }
      const afCn = af.getChildByName('check_normal')
      if (afCn) {
        const sp = afCn.getComponent(Sprite)
        if (sp) sp.color = new Color(190, 190, 190, 255)
      }
      const afCk = af.getChildByName('Checkmark')
      if (afCk) {
        const sp = afCk.getComponent(Sprite)
        if (sp) sp.color = new Color(60, 180, 80, 255)
      }
    }
  }

  /** 滑块区域标签 - 黄色加粗 */
  private beautifySliders() {
    const sliderSections = [
      'panel/content/minimum_multiple',
      'panel/content/low_score'
    ]
    for (const path of sliderSections) {
      const node = this.view[path]
      if (!node) continue
      const lc = node.getComponent(Label)
      if (lc) { lc.color = new Color(200, 160, 40, 255); lc.isBold = true }
    }
  }

  /** 按钮 - 橙色木纹质感，白色加粗文字 */
  private beautifyButtons() {
    // 创建按钮 - 橙色木纹大按钮
    const createBtn = this.view['panel/create_btn']
    if (createBtn) {
      const sp = createBtn.getComponent(Sprite)
      if (sp) sp.color = new Color(215, 120, 30, 255)
      const lb = createBtn.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(255, 255, 255, 255); lc.isBold = true }
      }
    }

    // 返回按钮 - 同风格小按钮
    const backBtn = this.view['panel/bottom/back_btn']
    if (backBtn) {
      const sp = backBtn.getComponent(Sprite)
      if (sp) sp.color = new Color(180, 110, 40, 255)
      const lb = backBtn.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(255, 255, 255, 255); lc.isBold = true }
      }
    }

    // 更多按钮 - 金色小按钮
    const moreBtn = this.view['panel/content/custom_text/custom_btn']
    if (moreBtn) {
      const sp = moreBtn.getComponent(Sprite)
      if (sp) sp.color = new Color(220, 160, 40, 255)
      const lb = moreBtn.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(255, 255, 255, 255); lc.isBold = true }
      }
    }

    // 更多面板 - 确定按钮
    const defBtn = this.view['more_panel/more_panel_bg/define_btn']
    if (defBtn) {
      const sp = defBtn.getComponent(Sprite)
      if (sp) sp.color = new Color(215, 120, 30, 255)
      const lb = defBtn.getChildByName('Label')
      if (lb) {
        const lc = lb.getComponent(Label)
        if (lc) { lc.color = new Color(255, 255, 255, 255); lc.isBold = true }
      }
    }
  }

  /** 区域标题标签 - 黄色加粗 */
  private beautifySectionTitles() {
    const secTitles = [
      'panel/content/custom_text',
      'panel/content/minimum_multiple',
      'panel/content/low_score',
      'panel/content/double_model',
      'panel/content/nums',
      'panel/content/games'
    ]
    for (const path of secTitles) {
      const node = this.view[path]
      if (!node) continue
      const lc = node.getComponent(Label)
      if (lc) { lc.color = new Color(190, 145, 35, 255); lc.isBold = true }
    }
  }

  /** 其他细节 */
  private beautifyMisc() {
    // 底部标题 - 白色加粗
    const title = this.view['panel/bottom/title']
    if (title) {
      const lc = title.getComponent(Label)
      if (lc) { lc.color = new Color(255, 255, 255, 255); lc.isBold = true }
    }
    // 更多面板背景
    const morePanelBg = this.view['more_panel/more_panel_bg']
    if (morePanelBg) {
      const sp = morePanelBg.getComponent(Sprite)
      if (sp) sp.color = new Color(245, 225, 185, 255)
    }
  }

  /** 动态加载新背景图，失败时使用暖黄色底色 */
  private loadBgImage() {
    const bgNode = this.view['panel/bg'] || this.view['bg']
    if (!bgNode) return
    const sprite = bgNode.getComponent(Sprite)
    if (!sprite) return

    // 先设置暖黄色底色作为 fallback（纯色背景，不依赖外部图片）
    sprite.color = new Color(245, 225, 185, 255)

    // 可选：如果需要加载自定义背景图，取消下面注释并确保图片存在
    // const bgUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1) + 'CreateRoom_bg.jpg'
    // assetManager.loadRemote<ImageAsset>(bgUrl, (err, imageAsset) => {
    //   if (err) {
    //     console.log('[CreateRoomUI] 使用默认暖黄色背景')
    //     return
    //   }
    //   const sf = SpriteFrame.createWithImage(imageAsset)
    //   sprite.spriteFrame = sf
    //   sprite.color = new Color(255, 255, 255, 255)
    //   Utils.fitBg(bgNode)
    // })
  }

  // 回显规则
  private echoRule() {
    let ruleStr = localStorage.getItem('rule')
    if (!ruleStr) {
      return
    }
    let rule = JSON.parse(ruleStr)
    // 抢庄模式
    this.view[`panel/content/rob/Toggle${rule.waysType}`].getComponent(Toggle).isChecked = true
    // 操作倍数
    this.optionType = rule.optionType
    this.options = rule.options
    this.view[`panel/content/multiple/Toggle${rule.optionType}`].getComponent(Toggle).isChecked = true
    if (rule.optionType == 3) {
      let str = `强攻X${this.options[0]}${this.options[0] >= 10 ? '   ' : '     '}闷牌X${this.options[2]}${this.options[2] >= 10 ? '   ' : '     '}水鱼X${this.options[4]}${this.options[4] >= 10 ? '   ' : '     '}水鱼天下X${this.options[5]}`;
      this.view['panel/content/multiple/Toggle3/Label'].getComponent(Label).string = str;
    }
    // 最低倍数
    this.view['panel/content/minimum_multiple/Slider'].getComponent(SliderCtrl).value = rule.minMultiple
    this.view['panel/content/minimum_multiple/Slider'].getComponent(SliderCtrl).setValue(rule.minMultiple)
    // 低分
    this.view['panel/content/low_score/Slider'].getComponent(SliderCtrl).value = rule.lowScore
    this.view['panel/content/low_score/Slider'].getComponent(SliderCtrl).setValue(rule.lowScore)
    // 加倍模式
    if (rule.isDouble == 2) {
      this.view[`panel/content/double_model/ToggleGroup/Toggle1`].getComponent(Toggle).isChecked = true
    }
    else {
      this.view[`panel/content/double_model/ToggleGroup/Toggle2`].getComponent(Toggle).isChecked = true
    }
    // 人数
    this.view[`panel/content/nums/ToggleGroup/Toggle${rule.userType}`].getComponent(Toggle).isChecked = true
    // 局数
    this.view[`panel/content/games/ToggleGroup/Toggle${rule.numType}`].getComponent(Toggle).isChecked = true
    // 只允许好友加入
    this.view['panel/content/allow_friend'].getComponent(Toggle).isChecked = rule.allowOnlyFriends == 1 ? true : false
  }

  // 监听点击
  private onClick() {
    // 关闭
    this.addButtonListener('panel/bottom/back_btn', this, this.close)
    this.addButtonListener('mask', this, () => {
      this.node.destroy()
    })
    // 更多-打开、关闭
    this.addButtonListener('panel/content/custom_text/custom_btn', this, this.openMorePanel)
    this.addButtonListener('more_panel', this, this.closeMorePanel)
    // 更多-确定倍数
    this.addButtonListener('more_panel/more_panel_bg/define_btn', this, this.defineMultiple)
    // 创建
    this.addButtonListener('panel/create_btn', this, this.createRoom)

    /*
     * ToggleContainer 添加点击音效
     */
    // 抢庄模式
    this.onToggleContainerClick(this.view['panel/content/rob'].getComponent(ToggleContainer))
    // 操作倍数
    this.onToggleContainerClick(this.view['panel/content/multiple'].getComponent(ToggleContainer), 'multiple')
    // 加倍模式
    this.onToggleContainerClick(this.view['panel/content/double_model/ToggleGroup'].getComponent(ToggleContainer))
    // 人数
    this.onToggleContainerClick(this.view['panel/content/nums/ToggleGroup'].getComponent(ToggleContainer))
    // 场数
    this.onToggleContainerClick(this.view['panel/content/games/ToggleGroup'].getComponent(ToggleContainer))
    // 只允许好友加入
    this.addButtonListener('panel/content/allow_friend', this, () => {
      SoundMgr.Instance.playSound()
    })
  }

  // 创建
  private createRoom() {
    SoundMgr.Instance.playSound()

    // 叫庄模式 1-抢庄 2-随机 3-轮庄
    let waysType: number = 0;
    for (let item of this.view['panel/content/rob'].getComponent(ToggleContainer).toggleItems) {
      if (item.isChecked) {
        waysType = parseInt(item.node.name.replace('Toggle', ''))
      }
    }
    // 操作倍数
    for (let item of this.view['panel/content/multiple'].getComponent(ToggleContainer).toggleItems) {
      if (item.isChecked) {
        this.optionType = parseInt(item.node.name.replace('Toggle', ''))
      }
    }
    if (this.optionType == 1) {
      this.options = [2, 2, 3, 2, 4, 8]
    }
    else if (this.optionType == 2) {
      this.options = [3, 2, 2, 2, 4, 8]
    }
    // 最低倍数[1-5]
    let minMultiple: number = this.view['panel/content/minimum_multiple/Slider'].getComponent(SliderCtrl).value
    // 底分[1-10]
    let lowScore: number = this.view['panel/content/low_score/Slider'].getComponent(SliderCtrl).value
    // 加倍模式 1-是 2-否
    let isDouble: number = 0;
    for (let item of this.view['panel/content/double_model/ToggleGroup'].getComponent(ToggleContainer).toggleItems) {
      if (item.isChecked) {
        item.node.name == 'Toggle1' ? isDouble = 2 : isDouble = 1
      }
    }
    // 房间人数类型 1-6人 2-9人
    let userType: number = 0;
    for (let item of this.view['panel/content/nums/ToggleGroup'].getComponent(ToggleContainer).toggleItems) {
      if (item.isChecked) {
        userType = parseInt(item.node.name.replace('Toggle', ''))
      }
    }
    // 房间局数 1-6局-2房卡 2-9局-3房卡 3-12局-4房卡 4-24局-8房卡
    let numType: number = 0;
    for (let item of this.view['panel/content/games/ToggleGroup'].getComponent(ToggleContainer).toggleItems) {
      if (item.isChecked) {
        numType = parseInt(item.node.name.replace('Toggle', ''))
      }
    }
    // 只允许好友加入 1-是 2-否
    let allowOnlyFriends: number = this.view['panel/content/allow_friend'].getComponent(Toggle).isChecked ? 1 : 2

    let param = {
      waysType,
      options: this.options,
      numType,
      userType,
      originType: this.originType,
      minMultiple,
      lowScore,
      isDouble,
      allowOnlyFriends,
      houseId: this.houseId,
      optionType: this.optionType
    }
    // 缓存本地
    localStorage.setItem('rule', JSON.stringify(param))

    // 发起请求
    // RoomProxy.Insance.createRoom(obj)
    globalThis.pinus.request('connector.entryHandler.createRoom', param, (data: any) => {
      if (data.code == 200) {
        // 交给大厅去处理
        APP.EventMgr.emit('createRoomSuccess', data)
      }
      else {
        APP.UIMgr.showAlert(data.err)
      }
    })
  }

  // 更多-确定倍数
  private defineMultiple() {
    SoundMgr.Instance.playSound()
    // 倍数选项
    this.optionType = 3;
    this.options = [
      // 强攻
      this.view['more_panel/more_panel_bg/qianggong/Slider'].getComponent(SliderCtrl).value,
      // 反
      this.view['more_panel/more_panel_bg/fan/Slider'].getComponent(SliderCtrl).value,
      // 闷开
      this.view['more_panel/more_panel_bg/mengpai/Slider'].getComponent(SliderCtrl).value,
      // 闷认
      this.view['more_panel/more_panel_bg/ren/Slider'].getComponent(SliderCtrl).value,
      // 水鱼
      this.view['more_panel/more_panel_bg/shuiyu/Slider'].getComponent(SliderCtrl).value,
      // 水鱼天下
      this.view['more_panel/more_panel_bg/shuiyutianxia/Slider'].getComponent(SliderCtrl).value
    ]
    // 显示倍数
    let str = `强攻X${this.options[0]}${this.options[0] >= 10 ? '   ' : '     '}闷牌X${this.options[2]}${this.options[2] >= 10 ? '   ' : '     '}水鱼X${this.options[4]}${this.options[4] >= 10 ? '   ' : '     '}水鱼天下X${this.options[5]}`;
    this.view['panel/content/multiple/Toggle3/Label'].getComponent(Label).string = str;
    // 选中选项
    this.view['panel/content/multiple'].children[2].getComponent(Toggle).isChecked = true
    // 关闭弹框
    this.view['more_panel'].active = false
  }

  // ToggleContainer 点击声音
  private onToggleContainerClick(target: ToggleContainer, type: string = '') {
    for (let item of target.toggleItems) {
      item.node.on('click', () => {
        SoundMgr.Instance.playSound()
        if (type == 'multiple') {
          // 选中选项
          this.view['panel/content/multiple/Toggle3/Label'].getComponent(Label).string = '以下数值倍数为玩家保存的倍数'
        }
      }, this)
    }
  }

  // 打开更多弹框
  private openMorePanel() {
    SoundMgr.Instance.playSound()
    this.view['more_panel'].active = true
    // 选中checkbox的名字
    let name: string = this.view['panel/content/multiple'].getComponent(ToggleContainer).activeToggles()[0].node.name
    let options = []
    if (name == 'Toggle1') {
      // [强攻, 反, 闷开, 闷认, 水鱼, 水鱼天下]
      options = [2, 2, 3, 2, 4, 8]
    }
    else if (name == 'Toggle2') {
      options = [3, 2, 2, 2, 4, 8]
    }
    else {
      options = this.options
    }
    /*
     * 回显值
     */
    // 强攻
    this.view['more_panel/more_panel_bg/qianggong/Slider'].getComponent(SliderCtrl).setValue(options[0])
    // 反
    this.view['more_panel/more_panel_bg/fan/Slider'].getComponent(SliderCtrl).setValue(options[1])
    // 闷开
    this.view['more_panel/more_panel_bg/mengpai/Slider'].getComponent(SliderCtrl).setValue(options[2])
    // 闷认
    this.view['more_panel/more_panel_bg/ren/Slider'].getComponent(SliderCtrl).setValue(options[3])
    // 水鱼
    this.view['more_panel/more_panel_bg/shuiyu/Slider'].getComponent(SliderCtrl).setValue(options[4])
    // 水鱼天下
    this.view['more_panel/more_panel_bg/shuiyutianxia/Slider'].getComponent(SliderCtrl).setValue(options[5])
  }
  // 关闭更多弹框
  private closeMorePanel() {
    this.view['more_panel'].active = false
  }

  // 关闭自己
  private close() {
    SoundMgr.Instance.playSound()
    this.node.destroy()
  }

  onEnable() {
    // 打开效果
    this.view['panel'].getComponent(Widget).bottom = -1810;
    new Tween(this.view['panel'].getComponent(Widget))
      .to(0.15, { bottom: 0 })
      .start();
  }
}
