# BAC0 21.12.3
import BAC0

bacnet = BAC0.lite(ip='192.168.0.102/24')
bacnet.discover(networks="known")
print("discovered devices:", bacnet.discoveredDevices)

print(bacnet.read("20:0xd20400000000 analogValue 1 presentValue"))