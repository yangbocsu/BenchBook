{"status":"public","group":"通信接口","title":"高速 CAN 总线","tags":"CANH CANL 终端电阻 120Ω ACK","summary":"CAN_H 接 CAN_H，CAN_L 接 CAN_L。典型高速 CAN 线形总线只在主干两端各接一个 120 Ω 终端。","ends":["CAN 适配器","CAN 节点"],"pins":[["CAN_H","CAN_H","显性位时 H 相对 L 的电压升高。"],["CAN_L","CAN_L","与 H 组成双绞线，分支尽量短。"]],"related":["rs485","logic"],"source":"https://www.ni.com/docs/en-US/bundle/veristand-net-api-ref/page/nationalinstruments-veristand-systemdefinitionapi-canport-termination.html"}
## 接线前确认
- 此图只画高速 CAN 差分对。两端均需 CAN 收发器，按手册确认隔离与参考地。MCU 的 CANTX、CANRX 不能直接连 H、L。
## 如何判断终端
- 在已断电且确认无残余电压的独立测试总线上，两个 120 Ω 并联理论约为 60 Ω。其他并联电路会影响实测值。
## 一直重发
- 确认有另一个正常工作且能应答的节点。仅监听模式不会发送 ACK。
- 核对标称位速率、采样点、经典 CAN 与 CAN FD 模式，以及 FD 数据段速率。
