
import { _decorator, Component, Node } from 'cc';

export class EventMgr extends Component {

  public static Instance: EventMgr = null as unknown as EventMgr;

  // {xx事件名: [{caller, func}(监听者), {caller, func}]}
  private eventsMap: any = {}

  onLoad(): void {
    if (EventMgr.Instance === null) {
      EventMgr.Instance = this;
    }
    else {
      this.destroy();
      return;
    }
  }

  /**
   * 订阅事件
   * @param eventName 事件名称
   * @param caller 回调this作用域
   * @param func 回调函数
   */
  public addEventListener(eventName: string, caller: any, func: Function) {
    if (!this.eventsMap[eventName]) {
      this.eventsMap[eventName] = [];
    }

    var eventQueue = this.eventsMap[eventName];
    eventQueue.push({
      caller: caller,
      func: func
    });
  }

  /**
   * 移除订阅
   * @param eventName 事件名称
   * @param caller 回调this作用域
   * @param func 回调函数
   * @returns 
   */
  public removeListenner(eventName: string, caller: any, func: Function) {
    if (!this.eventsMap[eventName]) {
      return;
    }

    var eventQueue = this.eventsMap[eventName];
    for (var i = 0; i < eventQueue.length; i++) {
      var obj = eventQueue[i];
      if (obj.caller == caller && obj.func == func) {
        eventQueue.splice(i, 1);
        break;
      }
    }

    if (eventQueue.length <= 0) {
      this.eventsMap[eventName] = null;
    }
  }

  /**
   * 发布事件
   * @param eventName 事件名称
   * @param udata 携带参数
   * @returns 
   */
  public emit(eventName: string, udata: any) {
    if (!this.eventsMap[eventName]) {
      return;
    }

    var eventQueue = this.eventsMap[eventName];
    for (var i = 0; i < eventQueue.length; i++) {
      var obj = eventQueue[i];
      // obj.func.call(obj.caller, eventName, udata);
      // obj.func(udata)
      obj.func.call(obj.caller, udata)
    }
  }
}


