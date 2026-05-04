import { EventMgr } from "./EventMgr";
import { NetMgr } from "./NetMgr";
import { ResMgr } from "./ResMgr";
import { SoundMgr } from "./SoundMgr";
import { TimerMgr } from "./TimerMgr";
import { UIMgr } from "./UIMgr";

/**
 * 存放单例模式的工具箱
 */
export default class APP {

  public static get EventMgr(): EventMgr {
    return EventMgr.Instance;
  }

  public static get NetMrg(): NetMgr {
    return NetMgr.Instance;
  }

  public static get ResMgr(): ResMgr {
    return ResMgr.Instance;
  }

  public static get SoundMgr(): SoundMgr {
    return SoundMgr.Instance;
  }

  public static get TimerMgr(): TimerMgr {
    return TimerMgr.Instance;
  }

  public static get UIMgr(): UIMgr {
    return UIMgr.Instance;
  }
}