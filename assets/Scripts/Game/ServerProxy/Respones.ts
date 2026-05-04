export default {

  // 表示成功
  OK: 1,
  // 表示用户传递的参数错误
  INVALID_PARAMS: -100,
  // 系统错误 
  SYSTEM_ERR: -101,
  // 非法的账号
  ILLEGAL_ACCOUNT: -102,
  // 非法的操作
  INVALIDI_OPT: -103,

  Auth: {
    // 用户不存在
    USER_NOT_EXIST: 2,
    // 非法的账号
    ILLEGAL_ACCOUNT: 3,
    // token过期
    EXPIRE_TOKEN: 4,

    // 验证码过期
    SMS_CODE_EXPIRE: 5,
    // 无效的验证码
    SMS_CODE_INVALID: 6,
    // 当日验证码已达上限
    SMS_CODE_TOP: 7,
    // 手机号被占用
    PHONE_OCCUPY: 8
  },

  FishRest: {
    // 欢乐豆不足 
    BEANS_IS_NOT_ENOUGH: 2,
    // 欢乐豆太多
    BEANS_IS_EXCEED: 3,
    // 非法的分区
    INVALID_ZONE: 4
  },

  Room: {
    // 房卡不足
    CARDS_NOT_ENOUGH: 2,
    // 房间不存在
    ROOM_NOT_EXIST: 3,
    // 房间已结束
    GAME_ENDED: 4,
    // 房间人员已满
    ROOM_FULL: 5,
    // 游戏已经开始，不能退出房间
    DONT_QUIT_ROOM: 6
  }
};