export default {
  // 服务号
  Stype: {
    1: 'Auth',
    2: 'System',
    3: 'FishRest',
    4: 'Room'
  },

  /**
   * 鉴权服务 stype = 1
   */
  // 获取验证码
  GetCodeReq: 1001,
  GetCodeRes: 1002,
  1001: 'GetCodeReq',
  1002: 'GetCodeRes',
  // 手机号登录
  LoginByPhoneReq: 1003,
  LoginByPhoneRes: 1004,
  1003: 'LoginByPhoneReq',
  1004: 'LoginByPhoneRes',
  // token登录
  LoginByTokenReq: 1005,
  LoginByTokenRes: 1006,
  1005: 'LoginByTokenReq',
  1006: 'LoginByTokenRes',
  // 微信登录
  LoginByWechatReq: 1007,
  LoginByWechatRes: 1008,
  1007: 'LoginByWechatReq',
  1008: 'LoginByWechatRes',
  // 绑定手机号
  BindPhoneReq: 1009,
  BindPhoneRes: 1010,
  1009: 'BindPhoneReq',
  1010: 'BindPhoneRes',
  // 重复登录通知
  RepeatLogin: 1011,
  1011: 'RepeatLogin',

  
  /**
   * 房间服务 stype = 4
   */
  // 广播-房间倒计时
  CountDownBroadcast: 4100,
  4100: 'CountDownBroadcast',
  
  // 创建房间
  CreateRoomReq: 4001,
  CreateRoomRes: 4002,
  4001: 'CreateRoomReq',
  4002: 'CreateRoomRes',
  // 加入房间
  JoinRoomReq: 4003,
  JoinRoomRes: 4004,
  4003: 'JoinRoomReq',
  4004: 'JoinRoomRes',
  // 广播-用户进入房间
  UserEnterBroadcast: 4005,
  4005: 'UserEnterBroadcast',
  // 获取房间信息
  GetRoomReq: 4006,
  GetRoomRes: 4007,
  4006: 'GetRoomReq',
  4007: 'GetRoomRes',
  // 退出房间
  QuitRoomReq: 4008,
  4008: 'QuitRoomReq',
  QuitRoomRes: 4009,
  4009: 'QuitRoomRes',
  // 广播-用户退出房间
  UserQuitBroadcast: 4010,
  4010: 'UserQuitBroadcast',
  // 发送准备
  ReadyReq: 4011,
  4011: 'ReadyReq',
  // 广播-用户准备
  ReadyBroadcast: 4012,
  4012: 'ReadyBroadcast',

  /* // 发送准备
  
  // 广播-发牌
  DealBroadcast: 4012,
  4012: 'DealBroadcast',
  // 抢庄
  RobDealerReq: 4013,
  4013: 'RobDealerReq',
  // 广播-用户抢庄的倍数
  RobDealerBroadcast: 4014,
  4014: 'RobDealerBroadcast',
  // 广播-确定庄家
  DefineDealerBroadcast: 4015,
  4015: 'DefineDealerBroadcast',
  // 选择倍数
  MultipleReq: 4016,
  MultipleRes: 4017,
  4016: 'MultipleReq',
  4017: 'MultipleRes',
  // 广播-用户选择的倍数
  MultipleBroadcast: 4018,
  4018: 'MultipleBroadcast',
  // 选择是否加倍
  DoubleReq: 4019,
  4019: 'DoubleReq',
  // 广播-用户选择是否加倍
  DoubleBroadcast: 4020,
  4020: 'DoubleBroadcast',
  // 组装牌
  OrderPokerReq: 4021,
  4021: 'OrderPokerReq',
  // 广播-用户组装牌
  OrderPokerBroadcast: 4022,
  4022: 'OrderPokerBroadcast',
  // 广播庄家操作闲家
  DealerHandleBeginBroadcast: 4023,
  4023: 'DealerHandleBeginBroadcast',
  // 庄家处理闲家
  DealerHandleReq: 4024,
  4024: 'DealerHandleReq',
  // 广播-庄家处理闲家
  DealerHandleBroadcast: 4025,
  4025: 'DealerHandleBroadcast',
  // 闲家处理庄家的操作
  PlayerHandleReq: 4026,
  4026: 'PlayerHandleReq',
  // 广播-闲家处理庄家的操作
  PlayerHandleBroadcast: 4027,
  4027: 'PlayerHandleBroadcast',
  // 游戏结算
  ResultBroadcast: 4028,
  4028: 'ResultBroadcast',
  // 发送聊天消息
  ChatReq: 4030,
  4030: 'ChatReq',
  // 广播-聊天
  ChatBroadcast: 4031,
  4031: 'ChatBroadcast',
  // 广播-开始准备
  BeginReadyBroadcast: 4032,
  4032: 'BeginReadyBroadcast',
  // 广播-离线/上线
  OnlineBroadcast: 4033,
  4033: 'OnlineBroadcast',
  // 广播-房间解散
  DismissBroadcast: 4034,
  4034: 'DismissBroadcast'
 */
}