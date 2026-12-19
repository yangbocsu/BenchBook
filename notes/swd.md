{"status":"public","group":"调试工具","title":"J-Link 下载与 SWD","tags":"下载器 烧录 调试器 VTref SWCLK SWDIO NRST","summary":"先确认目标板供电和参考电压，再核对 SWDIO、SWCLK 与 GND。复位连接按目标芯片和调试器手册配置。","ends":["J-Link","目标板"],"pins":[["VTref","VDD_IO","目标板提供调试 IO 参考电压，VTref 是输入。"],["SWDIO","SWDIO","双向数据线。"],["SWCLK","SWCLK","调试器输出时钟。"],["GND","GND","确认允许共地后连接。"]],"related":["logic","uart"],"source":"https://kb.segger.com/9-pin_JTAG/SWD_connector"}
## 接线前确认
- 示意图按信号名排列。不同排线和转接板的针号不同，先找 1 脚。目标板独立供电时避免重复供电。
## 连接失败
- 先看调试器读到的目标电压。若为 0 V，检查供电、VTref 和地。
- 核对目标芯片与 SWD 模式，降低时钟并缩短排线。若固件重配调试脚，可在支持的芯片上接 nRESET 并尝试复位下连接。
