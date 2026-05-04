import APP from "../../Framework/Managers/APP";
import Cmd from "./Cmd";
import { NetEventDispatcher } from "./NetEventDispatcher";
import Respones from "./Respones";
import Stype from "./Stype";

export default class AuthProxy {
  public static Insance: AuthProxy = new AuthProxy();

  // 初始化监听消息
  public init(): void {
    APP.EventMgr.addEventListener(Cmd.Stype[Stype.Auth], this, this.onAuthServerReturn);
  }

  // 收到消息-转发给对应的模块
  private onAuthServerReturn(msg: any): void {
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

  // 获取验证码
  public getCode(phone: string) {
    NetEventDispatcher.Instance.sendMsg(Stype.Auth, Cmd.GetCodeReq, { phone });
  }
  // 手机号登录
  public loginByPhone(phone: string, code: string) {
    NetEventDispatcher.Instance.sendMsg(Stype.Auth, Cmd.LoginByPhoneReq, {
      phone,
      code
    });
  }
  // token登录
  public loginByToken(token: string) {
    NetEventDispatcher.Instance.sendMsg(Stype.Auth, Cmd.LoginByTokenReq, { token });
  }
}