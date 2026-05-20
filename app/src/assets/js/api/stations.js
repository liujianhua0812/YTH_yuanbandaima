import request from './request'

/**
 * API 10.1
 * @param name 站点名称
 * @returns {AxiosPromise}
 */
export function getStationProduction(name) {
  return request({
    url: `/stations/production`,
    method: 'get',
    params: {
      name
    }
  })
}

/**
 * API 10.2
 * @param name 站点名称
 * @param count 往前数的数量
 * @returns {AxiosPromise}
 */
export function getStationProductionHistory(name, count = 7) {
  return request({
    url: `/stations/production/history`,
    method: 'get',
    params: {
      name,
      count
    }
  })
}
