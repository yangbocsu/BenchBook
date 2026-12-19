# BenchBook · 嵌入式工程手册

**V0101** · [yangbocsu](https://github.com/yangbocsu) · [在线手册](https://yangbocsu.github.io/BenchBook/) · [版本记录](https://github.com/yangbocsu/BenchBook/releases)

在调试台前查接线、读报文、排故障。每篇先给结论，再用交互图解释信号关系，最后给出能动手验证的排查步骤。设计目标是 **10 秒找到答案，1 分钟理解原理，5 分钟完成基础排查**。

## 从现场问题开始

| 你可能遇到的问题 | 手册条目 | 动手试试 |
| --- | --- | --- |
| 电表的 T/R+ 和 T/R− 接哪里？ | [RS-485](https://yangbocsu.github.io/BenchBook/#rs485) | 点击 A+，核对两端极性 |
| 只看 MCU 日志，需要接哪几根线？ | [USB 转 TTL](https://yangbocsu.github.io/BenchBook/#uart) | 选 RXD，确认数据方向 |
| CAN 为什么测到约 60 Ω？ | [高速 CAN](https://yangbocsu.github.io/BenchBook/#can) | 展开终端电阻说明 |
| 怎么同时抓请求和应答？ | [逻辑分析仪](https://yangbocsu.github.io/BenchBook/#logic) | 分别查看 CH0、CH1 |
| 下载器为什么读到 0 V？ | [J-Link 与 SWD](https://yangbocsu.github.io/BenchBook/#swd) | 查看 VTref 的作用 |
| 读 76 个寄存器，应答为何出现 98？ | [Modbus RTU](https://yangbocsu.github.io/BenchBook/#rtu) | 选「读 76 个」，点 00 4C 和 98 |
| TCP 长度为何比完整报文少 6？ | [Modbus TCP](https://yangbocsu.github.io/BenchBook/#tcp) | 切换功能码并点长度字段 |

## Modbus 交互实验

1. 选 03 读保持寄存器或 04 读输入寄存器，改数量并观察应答字节数。点击字段可查看从 0 开始的字节偏移和解释。
2. 切换 RTU / TCP，比较相同 PDU 在两种传输下的帧头和帧尾。TCP 特有的单元 ID 超出 RTU 单播范围时，切回 RTU 自动恢复站号 1。
3. 选 06 写单个或 10 写多个，输入十进制值。比较正常回显，再选 01–04 异常应答。异常由用户指定。所有读写均为本地演示，不访问设备。
4. 点击「复制整帧」获得完整的十六进制字节串。读数为教学模拟值，请勿将示例写帧直接发送到现场设备。

搜索支持多个关键词，例如「串口 乱码」。点星标收藏，手机上点「目录」切换条目。页面免登录，无后端依赖。接线图展示信号对应关系，实际针序、电平、隔离和接地条件须以设备手册为准。

## 长期内容规划

| 方向 | 计划覆盖的主题 |
| --- | --- |
| 通信接口 | UART、RS-232/422/485、CAN FD、SPI、I²C、USB、以太网 |
| 仪器与工具 | 串口转换器、逻辑分析仪、示波器、万用表、下载器 |
| 通信协议栈 | Modbus RTU/TCP、CANopen、TCP/IP、mDNS、MQTT、TLV |
| MCU 与操作系统 | STM32、GD32、DMA、中断、Cache、FreeRTOS、启动与升级 |
| 存储与数据 | Flash 地址换算、FlashDB、环形缓冲区、字节序与掉电保存 |
| 硬件基础 | IO 电平、差分信号、隔离、CT 变比与功率测量 |
| 故障案例 | 复现条件、测量证据、定位过程、修复和回归验证 |
| 开发与自动化 | Git、Keil、Python、自动下载与测试 |

写作顺序建议为「一句话结论 → 适用条件 → 接线或帧图 → 引脚或字段解释 → 原理 → 按症状排查 → 关联阅读和来源」。型号特有的针序和实测结果单独成篇，注明型号、版本与观察方向。

## 软件架构

```mermaid
flowchart TD
  A["notes/*.md 知识条目"] --> B["build.py 校验与筛选"]
  C["src/template.html 页面和交互"] --> D["生成静态页面"]
  B --> D
  D --> E["docs/index.html"]
  E --> F["GitHub Pages"]
  E --> G["离线阅读"]
```

知识条目拥有独立 ID。分类决定目录，标签补充俗称和故障关键词，关联 ID 连接接口、工具与协议。接线和报文共用一套页面外壳，新增普通条目无需修改界面代码。

## 版本路线

已实现 V0100 和 V0101，其余为计划，可按使用频率调整。

| 版本 | 范围 |
| --- | --- |
| V0100 | 6 篇条目、交互接线图、示例报文解析、搜索、收藏、关联阅读、单页离线版 |
| V0101 | Modbus RTU / TCP 交互实验、四种读写功能码、异常应答和自动校验 |
| 后续接口专题 | 补齐 UART、TTL、RS-232、RS-485、DB9 对照与接线选择 |
| V0102 | 高速 CAN 多节点拓扑、SPI、I²C、SWD 与串口时序演示 |
| V0103 | 逻辑分析仪采样计算、示波器与下载器专题 |
| V0104 | 自定义 Modbus 报文解析、CRC16、Flash 地址和大小端换算 |
| V0105 | 故障案例库、症状索引、反向关联 |
| V0106 | GitHub Actions 自动构建与发布 |
| V0200 | PWA 离线安装、知识图谱、学习与自测 |

## 本地使用

打开 docs/index.html 即可离线使用。按 / 搜索，按 Esc 返回。复制浏览器地址中的 #rs485 等短链接可直达条目。收藏保存在当前浏览器，离线文件和线上站点的收藏可能不同。

## 发布到 GitHub Pages

1. 建议单独创建 BenchBook 仓库。只想上线页面时，仅把 docs 文件夹上传到 main 分支根目录，确保文件为 docs/index.html。也可以在检查所有内容可公开后，将工程根目录里的内容一起提交。
2. 在 Settings → Pages → Build and deployment 选择 Deploy from a branch，选择 main 与 /docs 后保存。待部署完成，以 Pages 显示的网址为准。若使用 yangbocsu/BenchBook 且未自定义域名，预计地址为 https://yangbocsu.github.io/BenchBook/ 。
3. 更新时先重新生成页面，提交更新后的 docs/index.html。建议按 V0102、V0103 递增，修改模板版本号再构建，用同名 Git 标签记录版本。仅提交笔记不会触发重新生成。
4. GitHub 发布设置参考 https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

公开仓库中任何人都能查看已提交的源文件及历史。draft 只阻止条目进入网页。公司原理图、未公开协议和原始日志请留在独立内网目录，公开版只使用可公开的说明及脱敏示例。

## 每次新增一篇

1. 复制 notes/template.md 为 notes/spi.md。文件名是稳定链接 ID，使用小写英文、数字与短横线。可以建子目录，但文件名不可重复。
2. 首段为 JSON，后面是 Markdown 子集，仅支持二级标题与每行一条的简短列表。正文按纯文本转义。group 自动形成导航，tags 填中英文别名、丝印和故障现象，related 填已有 ID。替换 source 为可信的 HTTPS 手册链接。
3. 接线图保留 ends 和 pins，每一行是左端、右端、解释，按连接关系排列，并非物理针序。字段解析参考 rtu.md 的 frame，每行是字节、含义、解释。二者选一，也可都省略写普通笔记。建议使用简短端子名。
4. 审核后把 status 改为 public。在工程目录运行 Python 3.9+ 的 python build.py 或双击 build.bat。无第三方依赖。生成失败时先修正提示的条目，不要发布旧页面。
5. 打开 docs/index.html，查关键词、点信号线，并检查关联阅读。首次发布检查 320、393 和 1366 像素宽度、手机目录、星标刷新、深链接返回、离线打开和外部参考链接。

## 维护与验证

- notes 是知识源。每个知识点只存一份，工具、接口、协议通过 related 互链。设备型号差异新建条目，注明手册版本、端子朝向、是否实测，避免覆盖通用规则。
- build.py 负责筛选、校验和打包。src/template.html 负责目录、检索、收藏与图形。当前按全文子串检索，多个空格分隔的词需同时出现。数据和界面打包到单文件，不发起远程内容请求。
- 扩展顺序建议先加入症状索引和反向链接，再将 draw 拆成图形组件，增加 CAN 多节点拓扑、UART 时序、连接器正反视图。端子配对图无法表达实际针序和总线分支。
- 内容变多时按实测加载时间决定是否把全文索引与详情拆开。若希望只在 GitHub 编辑文章，后续可将构建交给 Actions，验证通过只部署 docs。再考虑 PWA 缓存与版本更新提醒。

## 验收范围

V0100 已检查构建、条目渲染逻辑、字段切换、搜索、收藏与草稿过滤。示例用于学习，未对具体硬件做接线验证。

V0101 新增 src/modbus.js 组帧逻辑、src/lab.js 交互控件和 src/lab.css 样式。运行 python build.py 后即可离线使用。开发者可在项目根目录运行 node tests/modbus.cjs 复核标准示例、长度边界和异常帧。