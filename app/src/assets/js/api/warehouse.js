import request from './request'

export function getWarehouseInventories(params) {
  return request({
    url: `/warehouse`,
    method: 'get',
    params
  })
}
//前十
export function getTopStock()
{
  return request({
    url:`/warehouse/top`,
    method:'get'
  })
}
export function getWarehouseStat(){
  return request({
    url:`/warehouse/stat`,
    method:'get'
  })
}
export function getDictionaries(){
  return request({
    url:`/dict/oa`,
    method:'get'
  })
}
