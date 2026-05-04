
import { _decorator, Component, Node } from 'cc';
import GameData from '../../Game/Utils/GameData';
import { EventMgr } from './EventMgr';

enum State {
  // 断开连接-未连接
  Disconnected = 0,
  // 正在连接
  Connecting = 1,
  // 已经连接
  Connected = 2
}

/**
 * websocket模块
 */
export class NetMgr extends Component {

  public static Instance: NetMgr = null;
  private url: string = '';
  // private url: string = GameData.wsUrl;

  private state: number = State.Disconnected;
  private sock: WebSocket = null;

  onLoad(): void {
    if (NetMgr.Instance === null) {
      NetMgr.Instance = this;
    }
    else {
      this.destroy();
      return;
    }

    this.state = State.Disconnected;
  }

  public init(url: string): void {
    this.url = url;
    this.state = State.Disconnected;
  }

  /**
   * 发送数据
   * @param data_arraybuf 
   */
  public send_data(dataArraybuf: ArrayBuffer) {
    if (this.state === State.Connected && this.sock) {
      this.sock.send(dataArraybuf);
    }
  }

  /**
   * 发起socket连接
   * @returns 
   */
  private connect_to_server(): void {
    if (this.state !== State.Disconnected) {
      return;
    }
    // 抛出一个正在重新连接的事件;
    EventMgr.Instance.emit("net_connecting", null);

    // 标记状态-连接中
    this.state = State.Connecting;
    this.sock = new WebSocket(this.url);
    this.sock.binaryType = "arraybuffer";

    this.sock.onopen = this._on_opened.bind(this);
    this.sock.onmessage = this._on_recv_data.bind(this);
    this.sock.onclose = this._on_socket_close.bind(this);
    this.sock.onerror = this._on_socket_err.bind(this);
  }

  // 收到数据
  private _on_recv_data(event: any) {
    EventMgr.Instance.emit("net_message", event.data);
  }

  private _on_socket_close(event: any) {
    console.log('断开连接');
    this.close_socket();
  }

  private _on_socket_err(event: any) {
    this.close_socket();
  }

  public close_socket() {
    if (this.state === State.Connected) {
      if (this.sock !== null) {
        this.sock.close();
        this.sock = null;
      }
    }
    EventMgr.Instance.emit("net_disconnect", null);
    this.state = State.Disconnected;
  }

  // 连接成功了
  private _on_opened(event: any) {
    // 标记状态-连接成功
    this.state = State.Connected;
    console.log("connect to server: " + this.url + " sucess!");
    EventMgr.Instance.emit("net_connect", null);
  }

  update(dt: number) {
    if (this.state !== State.Disconnected) {
      return;
    }
    this.connect_to_server()
  }
}
