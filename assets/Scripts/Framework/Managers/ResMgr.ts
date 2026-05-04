/*
  【注意】:
  ab包对象没有释放，如果有必要可以考虑释放;
  释放ab包对象，不会释放资源;

  预加载资源使用接口:  preloadResPkg/releaseResPkg, 常驻内存资源，可以不写入释放资源包;
  游戏中较大的资源,可以采用preleadAsset/releaseAsset 单个使用释放
  游戏中获取资源: getAsset(); 
*/

import { _decorator, Component, Node, assetManager, AssetManager, Asset, LoadCompleteCallback, ImageAsset, SpriteFrame, Texture2D } from 'cc';
import APP from './APP';

export class ResMgr extends Component {
  public static Instance: ResMgr = null;

  private totalAb: number = 0;
  private nowAb: number = 0;
  private now: number = 0;
  private total: number = 0;

  onLoad(): void {
    if (ResMgr.Instance === null) {
      ResMgr.Instance = this;
    }
    else {
      this.destroy();
      return;
    }
  }

  /*
  var resPkg = {
      "Ab包名字": [
          { typeAsset: 资源类型, urls: []},
          { typeAsset: 资源类型, urls: []},
          ...
      ],
  
      "Ab包名字": 资源类型, 表示整包ab包按照一个类型加载;
      ... ..
  };
  progress(now, total)
  */

  /**
   * 批量预加载资源
   * @param resPkg 
   * @param progress 
   * @param endFunc 
   */
  public preloadResPkg(resPkg: any, progress: Function, endFunc: Function): void {
    this.totalAb = 0;
    this.nowAb = 0;
    this.total = 0;
    this.now = 0;
    for (var key in resPkg) {
      this.totalAb++;
      if (resPkg[key] instanceof Array) {
        for (let i = 0; i < resPkg[key].length; i++) {
          this.total += resPkg[key][i].urls.length;
        }
      }
    }
    console.log('[ResMgr] 开始加载 bundle，总数:', this.totalAb, '资源包:', Object.keys(resPkg));
    // 加载ab包
    for (var key in resPkg) {
      const bundleName = key;
      assetManager.loadBundle(bundleName, (err: any, bundle: AssetManager.Bundle) => {
        if (err) {
          console.error("[ResMgr] load bundle 失败: " + bundleName, err);
          // 即使失败也增加计数，避免卡死
          this.nowAb++;
          console.log('[ResMgr] bundle 加载进度:', this.nowAb, '/', this.totalAb);
          if (this.nowAb >= this.totalAb) {
            console.log('[ResMgr] 所有 bundle 加载完成（包括失败），开始加载资源');
            this.preloadAssetsInAssetsBundles(resPkg, progress, endFunc);
          }
          return;
        }
        console.log('[ResMgr] bundle 加载成功:', bundleName);
        this.nowAb++;
        console.log('[ResMgr] bundle 加载进度:', this.nowAb, '/', this.totalAb);
        if (!(resPkg[bundle.config.name] instanceof Array)) {
          let infos = bundle.getDirWithPath("/");
          this.total += (infos.length);
        }
        // ab包加载完毕
        if (this.nowAb >= this.totalAb) {
          console.log('[ResMgr] 所有 bundle 加载完成，开始加载资源');
          this.preloadAssetsInAssetsBundles(resPkg, progress, endFunc);
        }
      })
    }
  }

  /**
   * 批量释放资源
   * @param resPkg 
   */
  public releaseResPkg(resPkg: any): void {
    for (var key in resPkg) {
      let abBundle: AssetManager.Bundle = assetManager.getBundle(key) as AssetManager.Bundle;
      if (!abBundle) {
        continue;
      }

      if (resPkg[key] instanceof Array) {
        for (let i = 0; i < resPkg[key].length; i++) {
          this.releaseAssetsInUrls(abBundle, resPkg[key][i].typeAsset, resPkg[key][i].urls);
        }
      }
      else {
        let typeAsset = resPkg[key];
        let infos = abBundle.getDirWithPath("/");
        let urls: any = [];
        for (let i = 0; i < infos.length; i++) {
          urls.push(infos[i].path);
        }
        this.releaseAssetsInUrls(abBundle, typeAsset, urls);
      }
    }
  }

  /**
   * 加载单个资源
   * @param abName 
   * @param url 
   * @param typeClass 
   * @param endFunc 
   */
  public preloadAsset(abName: string, url: string, typeClass: any, endFunc: Function): void {
    APP.UIMgr.showLoadTip()
    assetManager.loadBundle(abName, (err, abBundle: AssetManager.Bundle) => {
      if (err) {
        APP.UIMgr.hideLoadTip()
        console.log(err);
        return;
      }

      abBundle.load(url, typeClass, (err, asset: any) => {
        APP.UIMgr.hideLoadTip()
        if (err) {
          console.log(err);
          return;
        }

        if (endFunc) {
          endFunc(asset);
        }
      });
    });
  }

  /**
   * 释放单个资源
   * @param abName 
   * @param url 
   * @returns 
   */
  public releaseAsset(abName: string, url: string): void {
    var abBundle: AssetManager.Bundle = assetManager.getBundle(abName) as AssetManager.Bundle;
    if (!abBundle) {
      return;
    }
    abBundle.release(url);
  }

  /**
   * 获取已加载好的资源
   * @param abName 
   * @param url 
   * @returns 
   */
  public getAsset(abName: string, url: string): any {
    var abBundle: AssetManager.Bundle = assetManager.getBundle(abName) as AssetManager.Bundle;
    if (!abBundle) {
      return null;
    }

    return abBundle.get(url);
  }

  private loadAndRef(abBundle: AssetManager.Bundle, url: string, typeAsset: any, progress: Function, endFunc: Function): void {
    abBundle.load(url, typeAsset, (err: any, asset: Asset) => {
      if (err) {
        console.error("[ResMgr] load asset 失败:", url, err);
        // 即使失败也增加计数，避免卡死
        this.now++;
        console.log('[ResMgr] 资源加载进度:', this.now, '/', this.total);
        if (progress) {
          progress(this.now, this.total);
        }
        if (this.now >= this.total) {
          if (endFunc) {
            console.log('[ResMgr] 资源加载完成');
            endFunc();
          }
        }
        return;
      }

      // console.log("load asset success：", url);
      // 增加一个引用计数;
      asset.addRef();

      this.now++;
      if (progress) {
        progress(this.now, this.total);
      }
      if (this.now >= this.total) {
        if (endFunc) {
          console.log('[ResMgr] 资源加载完成');
          endFunc();
        }
      }
    })
  }

  private loadAssetsInUrls(abBundle: AssetManager.Bundle, typeAsset: any, urls: Array<string>, progress: Function, endFunc: Function): void {
    for (let i = 0; i < urls.length; i++) {
      this.loadAndRef(abBundle, urls[i], typeAsset, progress, endFunc);
    }
  }

  private releaseAssetsInUrls(abBundle: AssetManager.Bundle, typeAsset: any, urls: Array<string>): void {
    for (let i = 0; i < urls.length; i++) {
      let asset: Asset = abBundle.get(urls[i]) as Asset;
      if (!asset) {
        continue;
      }
      asset.decRef(true);
    }
  }

  private preloadAssetsInAssetsBundles(resPkg: any, progress: Function, endFunc: Function): void {
    for (var key in resPkg) {
      var abBundle: AssetManager.Bundle = assetManager.getBundle(key) as AssetManager.Bundle;
      if (!abBundle) {
        continue;
      }

      if (resPkg[key] instanceof Array) {
        for (let i = 0; i < resPkg[key].length; i++) {
          let typeAsset = resPkg[key][i].typeAsset || resPkg[key][i].assetType;
          if (!typeAsset) {
            console.warn('[ResMgr] 资源类型未定义, 跳过:', resPkg[key][i]);
          }
          this.loadAssetsInUrls(abBundle, typeAsset, resPkg[key][i].urls, progress, endFunc);
        }
      }
      else {
        let typeAsset = resPkg[key];
        let infos = abBundle.getDirWithPath("/");
        let urls: any = [];
        for (let i = 0; i < infos.length; i++) {
          urls.push(infos[i].path);
        }
        this.loadAssetsInUrls(abBundle, typeAsset, urls, progress, endFunc);
      }
    }
  }

  /**
   * 加载远程资源
   * @param path 
   * @param callback 
   */
  public loadRemote(path: string) {
    return new Promise((resolve, reject) => {
      if (path.endsWith('.png') || path.endsWith('.jpg')) {
        assetManager.loadRemote<ImageAsset>(path, function (err, imageAsset) {
          if (err) {
            // callback && callback(err, null)
            reject(err)
            return;
          }
          // callback && callback(err, imageAsset)
          resolve(imageAsset)
        });
      }
      else {
        assetManager.loadRemote<ImageAsset>(path, { ext: '.png' }, function (err, imageAsset) {
          if (err) {
            // callback && callback(err, null)
            reject(err)
            return;
          }
          // callback && callback(err, imageAsset)
          resolve(imageAsset)
        });
      }
    })
  }
}
