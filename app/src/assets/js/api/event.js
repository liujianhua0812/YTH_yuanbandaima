//获取时序序列
import request from "./request";

export function getProductionEvent() {
  return request({
    url: `/event?type=production`,
    method: 'get'
  })
}
export function getSecurity(params) {
  return request({
    url: `/report/security`,
    method: 'get',
    params
  })
}
