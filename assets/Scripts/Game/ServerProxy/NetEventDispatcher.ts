import { _decorator, Component, Node } from 'cc';
import { EventMgr } from '../../Framework/Managers/EventMgr';
const { ccclass, property } = _decorator;
import { NetMgr } from '../../Framework/Managers/NetMgr';
import Cmd from './Cmd';

/**
 * 收到websocket消息转发模块
 */
@ccclass('NetEventDispatcher')
export class NetEventDispatcher extends Component {

  public static Instance: NetEventDispatcher = null;

  onLoad(): void {
    if (NetEventDispatcher.Instance === null) {
      NetEventDispatcher.Instance = this;
    }
    else {
      this.destroy();
      return;
    }
  }

  // 事件监听 websocket收到数据
  public init(): void {
    EventMgr.Instance.addEventListener("net_message", this, this.onRecvMsg);
  }

  /**
   * 收到数据
   * @param eventName 
   * @param data 
   */
  private onRecvMsg(data: ArrayBuffer) {
    /* // 获取服务号，命令号
    let dataView = new DataView(data);
    let stype = dataView.getInt16(0, true);
    let ctype = dataView.getInt16(2, true);

    // 获取序列化后的二进制数据
    var uint8Buf: Uint8Array = new Uint8Array(data);
    var msgBuf = uint8Buf.subarray(8);

    // 反序列化
    var body = null
    if (msgBuf.byteLength > 0) {
      body = proto[Cmd.Stype[stype]][Cmd[ctype]].decode(msgBuf);
    }
    // 转发对应的服务模块
    // EventMgr.Instance.emit(Cmd.Stype[stype], { ctype: ctype, bodyBuf: msgBuf });
    EventMgr.Instance.emit(Cmd.Stype[stype], {ctype, body}); */
  }

  /**
   * 发送数据
   * @param stype 
   * @param ctype 
   * @param proto_entity 
   * @param body 
   */
  public sendMsg(stype: number, ctype: number, body: any) {
    // console.log(Cmd.Stype[stype], Cmd[ctype], body);
    
    /* // step1：通过protobuf编码消息体
    let msgBuf = null;
    let msgBufLen = 0;
    if (body) {
      let rs = proto[Cmd.Stype[stype]][Cmd[ctype]].create(body);
      msgBuf = proto[Cmd.Stype[stype]][Cmd[ctype]].encode(rs).finish();
      msgBufLen = msgBuf.length;
    }

    // step2: 按照协议，封装二进制数据包
    var total_len = msgBufLen + 8;
    var buf = new ArrayBuffer(total_len);
    // 写入协议头
    var dataview = new DataView(buf);
    dataview.setInt16(0, stype, true);
    dataview.setInt16(2, ctype, true);
    dataview.setInt32(4, 0, true);
    // 写入协议体
    var uint8Buf = new Uint8Array(buf);
    uint8Buf.set(msgBuf, 8);

    // step3: WebSocket发送出去
    NetMgr.Instance.send_data(buf); */
  }
}

