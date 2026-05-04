import { _decorator, Component, Node } from 'cc';

class TimerNode {
  public callback: Function = null;
  // 定时器触发的时间间隔
  public duration: number = 0;
  // 第一次触发要隔多少时间
  public delay: number = 0;
  // 你要触发的次数
  public repeat: number = 0;
  // 这个Timer过去的时间
  public passedTime: number = 0;
  // 用户要传的参数
  public param: any = null;
  // 是否已经删除了
  public isRemoved: boolean = false;
  // 标识这个timer的唯一Id号
  public timerId: number = 0;
}

export class TimerMgr extends Component {

  public static Instance: TimerMgr = null;
  // 自增长的id, 表示唯一的timerId
  private autoIncId: number = 1;
  // 这个timerId--->Timer对象隐映射
  private timers: any = {};
  private removeTimers: Array<TimerNode> = [];
  private newAddTimers: Array<TimerNode> = [];

  onLoad(): void {
    if (TimerMgr.Instance === null) {
      TimerMgr.Instance = this;
    }
    else {
      this.destroy();
      return;
    }
  }

  update(dt: number): void {
    // 把新加进来的放入到我们的表里面来
    for (let i = 0; i < this.newAddTimers.length; i++) {
      this.timers[this.newAddTimers[i].timerId] = this.newAddTimers[i];
    }
    this.newAddTimers.length = 0;
    // end

    for (let key in this.timers) {
      var timer = this.timers[key];
      if (timer.isRemoved) {
        this.removeTimers.push(timer);
        continue;
      }

      // 更新一下timer时间
      timer.passedTime += dt;
      if (timer.passedTime >= (timer.delay + timer.duration)) {
        // 做一次触发
        timer.callback(timer.param);
        timer.repeat--;
        timer.passedTime -= (timer.delay + timer.duration);
        // 很重要
        timer.delay = 0;

        // 触发次数结束，我们是不是要删除这个Timer;
        if (timer.repeat == 0) {
          timer.isRemoved = true;
          this.removeTimers.push(timer);
        }
        // end 
      }
    }

    // 结束以后，清理掉要删除的Timer;
    for (let i = 0; i < this.removeTimers.length; i++) {
      delete this.timers[this.removeTimers[i].timerId];
    }
    this.removeTimers.length = 0;
  }

  /**
   * 定时器-带自定义参数
   * @param func 回调函数
   * @param param 自定义参数,回调时返回
   * @param repeat 触发的次数, <= 0 无限触发
   * @param duration 定时器触发的时间间隔
   * @param delay 第一次触发要隔多少时间
   * @returns 
   */
  public scheduleWithParams(func: Function, param: any, repeat: number, duration: number, delay: number = 0): number {
    let timer: TimerNode = new TimerNode();
    timer.callback = func;
    timer.param = param;
    timer.repeat = repeat;
    timer.duration = duration;
    timer.delay = delay;
    timer.passedTime = timer.duration;
    timer.isRemoved = false;
    timer.timerId = this.autoIncId;
    this.autoIncId++;
    this.newAddTimers.push(timer);
    return timer.timerId;
  }

  /**
   * 定时器-带自定义参数-触发一次
   * @param func 回调函数
   * @param param 自定义参数,回调时返回
   * @param delay 第一次触发要隔多少时间
   * @returns 
   */
  public scheduleWithParamsOnce(func: Function, param: any, delay: number): number {
    return this.scheduleWithParams(func, param, 1, 0, delay);
  }

  /**
   * 定时器
   * @param func 回调函数
   * @param repeat 触发的次数, <= 0 无限触发
   * @param duration 定时器触发的时间间隔
   * @param delay 第一次触发要隔多少时间
   * @returns 
   */
  public schedule(func: Function, repeat: number, duration: number, delay: number = 0): number {
    return this.scheduleWithParams(func, null, repeat, duration, delay);
  }

  /**
   * 定时器-触发一次
   * @param func 回调函数
   * @param delay 第一次触发要隔多少时间
   * @returns 
   */
  public scheduleOnce(func: Function, delay: number): number {
    return this.schedule(func, 1, 0, delay);
  }

  /**
   * 卸载定时器
   * @param timerId 开启定时器
   * @returns 
   */
  public unschedule(timerId: number) {
    if (!this.timers[timerId]) {
      return;
    }
    let timer: TimerNode = this.timers[timerId];
    timer.isRemoved = true;
  }
}

