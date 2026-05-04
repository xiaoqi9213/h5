export default class GameData {
  // ws连接配置（部署到服务器）
  public static wsConfig = {
    host: "h5-yx.kt295.cn",
    port: 443,
    ssl: true,
    path: '/ws'
  }
  public static shareUrl: string = 'https://h5-yx.kt295.cn'
  public static shareImgUrl: string = ''

  // 登录成功后，返回的用户数据
  public static userInfo = null; 

  // 房间id 房间信息
  public static roomId: any = 0 
  // 通过分享加入房间
  public static shareRoomId: any = ''
  public static roomInfo = null;
  // JSSDK配置信息
  public static jssdkConfig: any = {}


  public static chatMessage = [
    { id: 1, message: "不要半盘咯！整快点嘛！" },
    { id: 2, message: "水鱼天下，大杀八方！" },
    { id: 3, message: "喂哟！这个牌板扎得很，这把我通杀" },
    { id: 4, message: "密倒起，怕铲铲！" },
    { id: 5, message: "古得很勒，小蚂抓！" },
    { id: 6, message: "不要嘻哈，我的牌板扎得很！" },
    { id: 7, message: "阴包谷，拿小牌想麻我安？" },
    { id: 8, message: "来把水鱼高兴哈子嘛！" },
    { id: 9, message: "把把都是小牌，鬼火戳得很！" },
    { id: 10, message: "来来来，水鱼快到碗里来！" },
    { id: 11, message: "不摆咯，今天这个运气们！" },
    { id: 12, message: "活该一直输，紧导紧导不撒扑！" },
    { id: 13, message: "老表，你这牌伙儿晃很麻！" },
    { id: 14, message: "逢三不低头，怕铲铲！" },
    { id: 15, message: "冲宝儿，又着了嘛！" },
    { id: 16, message: "扎媒子整我安，几个坎皮匠！" },
    { id: 17, message: "你摸蛆安，皮嗦皮嗦嘞" },
    { id: 18, message: "刹一脚，我接个电话克" },
    { id: 19, message: "不是我吹牛，这把你们要着焊巴巴唠" },
    { id: 20, message: "哦豁，拐球唠，今天焊巴巴咯！" },
    { id: 21, message: "来整几把，克约会克！" },
    { id: 22, message: "紧到起嘛，不要绵扯扯嘞！" }
  ]
  public static getChatMessageById(id: number): any {
    return this.chatMessage[id - 1]
  }
}
