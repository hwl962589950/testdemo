export type FactionTheme =
  | 'neutral_bronze' // 玄黑金褐（地理溯源/天崩开局）
  | 'yuan_slate'     // 元廷苍灰蓝
  | 'rebel_crimson'  // 红巾军赭红
  | 'ming_vermilion' // 大明朱红
  | 'chen_green'     // 陈汉暗绿
  | 'zhang_purple';  // 张吴深紫

export const THEME_PALETTE: Record<
  FactionTheme,
  {
    plaqueBgStart: string;
    plaqueBgEnd: string;
    plaqueBorder: string;
    baseTop: string;
    baseSide: string;
    badgeBg: string;
  }
> = {
  neutral_bronze: {
    plaqueBgStart: '#3D2B1F',
    plaqueBgEnd: '#241811',
    plaqueBorder: '#D8C3A5',
    baseTop: '#6E5A47',
    baseSide: '#3E3023',
    badgeBg: '#4A3828',
  },
  yuan_slate: {
    plaqueBgStart: '#35526B',
    plaqueBgEnd: '#1F3345',
    plaqueBorder: '#C7D8E6',
    baseTop: '#4A6B85',
    baseSide: '#263C4F',
    badgeBg: '#314D63',
  },
  rebel_crimson: {
    plaqueBgStart: '#962E22',
    plaqueBgEnd: '#611A12',
    plaqueBorder: '#F2D5CE',
    baseTop: '#A8382B',
    baseSide: '#5E1B13',
    badgeBg: '#82281E',
  },
  ming_vermilion: {
    plaqueBgStart: '#B0251A',
    plaqueBgEnd: '#73130C',
    plaqueBorder: '#F7DFB9',
    baseTop: '#C42E21',
    baseSide: '#6E150E',
    badgeBg: '#992016',
  },
  chen_green: {
    plaqueBgStart: '#2E7347',
    plaqueBgEnd: '#1B4A2C',
    plaqueBorder: '#CBE8D4',
    baseTop: '#3B8556',
    baseSide: '#1D4D2E',
    badgeBg: '#28633E',
  },
  zhang_purple: {
    plaqueBgStart: '#543D73',
    plaqueBgEnd: '#322247',
    plaqueBorder: '#DDD0F0',
    baseTop: '#684E8C',
    baseSide: '#392852',
    badgeBg: '#4C366B',
  },
};

export type HeadgearType =
  | 'monk_tonsure'          // 僧侣光头戒疤（皇觉寺游方僧朱重八）
  | 'straw_cloth'           // 赤贫布巾/草帽
  | 'rebel_turban'          // 红巾军英雄巾/红额带
  | 'ming_helmet'           // 明制红缨凤翅铁盔（徐达/常遇春/汤和/帅将）
  | 'commander_crown'       // 统帅金梁红缨冠（郭子兴/吴国公）
  | 'scholar_jin'           // 四方平定巾/文士冠（儒将公爵）
  | 'minister_wusha'        // 明代展脚乌纱官帽（丞相李善长）
  | 'taoist_jin'            // 青田谋士东坡巾/纶巾（刘伯温）
  | 'qing_scholar_hat'      // 清代红缨暖帽/瓜皮帽（清代史家赵翼）
  | 'empress_hair'          // 贤内助发髻金钗（马氏/马皇后）
  | 'empress_phoenix_crown' // 大明开国皇后九龙四凤冠（马皇后盛装）
  | 'empress_plain_hair'    // 晚年清雅病榻素玉簪发髻（马皇后病容）
  | 'merchant_jin'          // 明代江南富商员外软巾（沈秀/沈万三）
  | 'emperor_yishan'        // 大明洪武正统折翅翼善冠
  | 'yuan_helmet'           // 元廷帝王笠子盔
  | 'mongol_warlord_helmet' // 北元蒙古毛缘尖顶铁笠盔+红马尾缨（王保保/也先）
  | 'eunuch_cap'            // 明代司礼监/镇守太监三山帽（王振/郭敬/曹吉祥/尚铭/梁芳）
  | 'eunuch_feiyu_hat'      // 明代西厂/厂卫提督鎏金漆黑大檐笠帽（汪直专属）
  | 'jurchen_fur_hat'       // 建州女真黑貂毛皮尖顶盔帽+侧辫（董山专属）
  | 'daoist_topknot_crown'  // 明代方士妖道青玉莲花道冠+披发（李孜省/李子龙专属）
  | 'consort_phoenix_hairpin' // 盛宠贵妃高耸鎏金步摇凤钗大髻（万贵妃盛装专属）
  | 'child_topknot';        // 明代幼童双丫总角发髻（幼年朱见深/幼年朱祐樘专属）

export type ExpressionType =
  | 'sad_hungry'            // 悲苦饥馑
  | 'sad_grief'             // 悲恸哀悼/病容愁苦（太祖临丧/晚年病疽）
  | 'determined'            // 坚毅果敢
  | 'scheming_squint'       // 深沉眯眼算计
  | 'warm_smile'            // 温和弯眼微笑
  | 'fierce_general'        // 威猛怒目武将
  | 'majestic';             // 帝王威严

export type BeardType =
  | 'none'
  | 'stubble'               // 青茬短须
  | 'short_mustache'        // 精悍八字短髭
  | 'long_three'            // 文臣三缕长髯
  | 'long_white'            // 高龄太师雪白长髯（宋濂）
  | 'full_warrior';         // 猛将浓密络腮短髯

export type CostumeType =
  | 'patched_monk'          // 补丁灰褐僧袍
  | 'rebel_tunic'           // 红巾镶边战袄
  | 'ming_armor'            // 明制山文甲锁子战袍
  | 'commander_robe'        // 统帅/公爵锦袍
  | 'scholar_robe'          // 文臣交领儒袍
  | 'qing_magua'            // 清代青绸马褂长袍（清代史家赵翼）
  | 'female_ruqun'          // 明制交领袄裙（马氏）
  | 'empress_ceremonial_robe' // 大明开国皇后大袖翟衣霞帔（马皇后）
  | 'dragon_robe'           // 朱红/玄黑团龙袍
  | 'ming_emperor_yellow_dragon' // 明代正统帝王明黄盘领四团龙衮服（成化帝朱见深等）
  | 'ming_emperor_fur_mantle'    // 明英宗沧桑深绛龙袍 + 玄黑貂毛御寒披肩（天顺先帝）
  | 'ming_official_roundcollar'  // 明代正统文官圆领大袖补服（盘领+白中单+超大撞色方补+玉銙革带）
  | 'daoist_robe';          // 玄青八卦鹤氅道袍（方士李孜省/妖道李子龙）

export type PropType =
  | 'none'
  | 'cracked_bowl'          // 缺口讨饭破碗
  | 'wood_fish'             // 化缘木鱼/禅杖
  | 'secret_letter'         // 汤和密信/敕书卷轴
  | 'iron_sword'            // 佩剑
  | 'spear'                 // 武将红缨长枪
  | 'command_seal'          // 立体鎏金帅印/官印
  | 'bamboo_book'           // 策论竹简/书卷
  | 'ivory_tablet'          // 朝臣象牙笏板（李善长/宋濂）
  | 'feather_fan'           // 谋士羽扇（刘伯温）
  | 'qing_book'             // 摊开线装典籍（赵翼）
  | 'gold_gift_box'         // 江南首富金帛礼盒（沈秀/沈万三）
  | 'hot_cake'              // 濠州怀藏滚烫炊饼（马氏）
  | 'sea_chart'             // 航海海图卷轴（郑和下西洋）
  | 'horsehair_whisk'       // 内官司礼太监白毫拂尘（王振/尚铭）
  | 'war_flag'              // 北京保卫战朱红守城令旗（于谦）
  | 'depot_tally'           // 西厂/东厂猩红鎏金侦缉腰牌（汪直）
  | 'curved_saber'          // 东北女真/塞外弯刀（董山）
  | 'taoist_talisman';      // 妖道朱砂五雷法黄符（李孜省/李子龙）

export interface CharacterAppearance {
  faction: FactionTheme;
  skinTone?: string;
  headgear: HeadgearType;
  expression: ExpressionType;
  beard: BeardType;
  costume: CostumeType;
  robePrimaryColor: string;
  robeAccentColor: string;
  skirtColor?: string;
  leftProp?: PropType;
  leftPropLabel?: string;
  rightProp?: PropType;
  waistSword?: boolean;
  hasCloak?: boolean;
  cloakColor?: string;
  faceShape?: 'oval' | 'square_imperial' | 'sharp_lean' | 'round_elder';
  highCheekbone?: boolean;
  ageLines?: boolean;
  foreheadHuadian?: boolean;
  buziBgColor?: string;
  buziMotif?: 'crane' | 'xiezhi' | 'peacock';
  hairRibbonColor?: string;
  baseScale?: number;
}

export interface CharacterProfile {
  id: string;
  name: string;
  title?: string;
  defaultAppearance: CharacterAppearance;
  skins?: Record<string, Partial<CharacterAppearance>>;
}

export interface TimelineSentence {
  id: string;
  sceneId: string;
  subId?: string;
  text: string;
  startSec: number;
  endSec: number;
  focusActorId?: string;
}
