
import { _decorator, Component, Node, Slider, Sprite, Label } from 'cc';
import { SoundMgr } from '../../../../Scripts/Framework/Managers/SoundMgr';
const { ccclass, property } = _decorator;

@ccclass('SliderCtrl')
export class SliderCtrl extends Component {

  @property
  private step: number = 1;
  @property
  private rangeMin: number = 1;
  @property
  private rangeMax: number = 10;
  @property
  private value: number = 1;

  // 滑动节点
  private slider: Slider = null;
  // 滑动背景图片
  private selectedSprite: Sprite = null;
  // 数字
  private numLabel: Label = null;

  onLoad() {
    this.node.on('slide', this.callback, this);
    this.selectedSprite = this.node.getChildByName('slider_selected').getComponent(Sprite);
    this.slider = this.node.getComponent(Slider);
    this.numLabel = this.node.getChildByName('Handle').getChildByName('num').getComponent(Label);

    // 初始赋值
    this.assignment()
    // 加减按钮点击事件
    this.node.getChildByName('add_btn').on('click', this.add, this);
    this.node.getChildByName('subtract_btn').on('click', this.subtract, this);

    // 给滑块添加点击声音
    /* this.node.getChildByName('Handle').on(Node.EventType.TOUCH_START, () => {
      SoundMgr.Instance.playSound()
    }, this) */
  }

  // 滑动事件
  callback(slider: Slider) {
    let progressNum = Math.round(slider.progress * (this.rangeMax - 1));
    let progress = progressNum / (this.rangeMax - 1);
    // 滑块进度
    slider.progress = progress;
    // 背景进度
    this.selectedSprite.fillRange = progress;

    this.value = progressNum + 1;
    this.numLabel.string = this.value.toString();
  }

  // 加
  add() {
    SoundMgr.Instance.playSound()
    if (this.value == this.rangeMax) {
      return;
    }
    this.value += this.step;
    this.assignment()
  }
  // 减
  subtract() {
    SoundMgr.Instance.playSound()
    if (this.value == this.rangeMin) {
      return;
    }
    this.value -= this.step;
    this.assignment()
  }
  // 给滑块赋值
  assignment() {
    let progress = (this.value - 1) / (this.rangeMax - 1);
    // 滑块进度
    this.slider.progress = progress;
    // 背景进度
    this.selectedSprite.fillRange = progress;
    // 数字
    this.numLabel.string = this.value.toString()
  }

  // 设置value
  setValue(value: number) {
    this.value = value
    this.assignment()
  }
}

