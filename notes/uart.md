{"status":"public","group":"通信接口","title":"UART 与 USB 转 TTL","tags":"串口 RX TX 3.3V 乱码 CH340 交叉","summary":"两端按自身方向标注时，TX 接对端 RX，RX 接对端 TX。目标板独立供电时一般不接 VCC。","ends":["USB 转 TTL","MCU"],"pins":[["TXD","RX","电脑发出的数据进入 MCU 的接收脚。"],["RXD","TX","查看打印日志时，接这一根信号线和参考地即可。"],["GND","GND","仅适用于可安全共地的非隔离低压电路。"]],"related":["logic","rs485","rtu"],"source":"https://learn.sparkfun.com/tutorials/serial-communication/wiring-and-hardware"}
## 接线前确认
- 核对双方 IO 电平与耐压。模块上的 3.3 V 跳帽可能只改变供电输出，需确认 TX 电平。不能直连 RS-232 或 485 总线。
## 一帧有多长
- 8N1 表示 8 数据位、无校验、1 停止位。加起始位共 10 位，115200 波特时每字节约 86.8 µs。
## 乱码排查
- 断开目标板，将适配器 TXD 和 RXD 短接，关闭本地回显，发送字符验证回环。测试后拆掉短接。
- 恢复接线，核对串口号、波特率、校验位和时钟。用 0x55 观察交替电平，测量单个位宽。
