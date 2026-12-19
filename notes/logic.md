{"status":"public","group":"调试工具","title":"逻辑分析仪抓串口","tags":"采样率 Saleae UART 波形 TTL 解码","summary":"在低压 UART 侧用两个通道分别监听 TX 和 RX，先看原始波形，再做协议解码。","ends":["逻辑分析仪","目标板"],"pins":[["CH0","TX","监听目标板发出的字节。"],["CH1","RX","监听目标板收到的字节。"],["GND","GND","先确认电脑地与被测地可安全相连。"]],"related":["uart","rs485"],"source":"https://www.saleae.com/support/specifications-hardware/electrical-characteristics/what-is-asynchronous-sampling"}
## 接线前确认
- 仅限确认安全的低压逻辑侧。先核对探头耐压、门限和接地条件。不要把普通探头接到逆变器高压侧或直接跨接差分总线。
## 采样率怎么算
- 每位采样点数约等于采样率除以波特率。例如 20 MHz ÷ 1.5625 Mbaud = 12.8 点/位。数字采样只能看到门限判决结果。
## 解码错误
- 普通非反相 UART 空闲为高，以下降沿触发，保留触发前数据。
- 为两路分别添加异步串口解码，核对位宽、数据位、奇偶校验和停止位。
