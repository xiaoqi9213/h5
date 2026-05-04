import APP from "../../Framework/Managers/APP";
import Cmd from "./Cmd";
import { NetEventDispatcher } from "./NetEventDispatcher";
import Respones from "./Respones";
import Stype from "./Stype";

export default class RoomProxy {
  public static Insance: RoomProxy = new RoomProxy();

  // 初始化监听消息
  public init(): void {
    APP.EventMgr.addEventListener(Cmd.Stype[Stype.Room], this, this.onServerReturn);
  }

  // 收到消息-转发给对应的模块
  private onServerReturn(msg: any): void {
    switch (msg.status) {
      // 系统错误
      case Respones.SYSTEM_ERR:
        APP.UIMgr.showToast('系统错误')
        break;
      // 参数错误
      case Respones.INVALID_PARAMS:
        APP.UIMgr.showToast('非法参数')
        break;
      default:
        APP.EventMgr.emit(Cmd[msg.ctype], msg.body);
        break;
    }
  }

  // 创建房间
  public createRoom(param: any) {
    NetEventDispatcher.Instance.sendMsg(Stype.Room, Cmd.CreateRoomReq, {room: param});
  }
  // 加入房间
  public joinRoom(roomId: string) {
    NetEventDispatcher.Instance.sendMsg(Stype.Room, Cmd.JoinRoomReq, {roomId})
  }
  // 退出房间
  public quitRoom(roomId: number, position: number) {
    NetEventDispatcher.Instance.sendMsg(Stype.Room, Cmd.QuitRoomReq, {roomId, position})
  }
  // 获取房间
  public getRoom(roomId: number) {
    NetEventDispatcher.Instance.sendMsg(Stype.Room, Cmd.GetRoomReq, {roomId})
  }

  // 准备
  public ready(roomId: number, position: number) {
    NetEventDispatcher.Instance.sendMsg(Stype.Room, Cmd.ReadyReq, {roomId, position})
  }
}