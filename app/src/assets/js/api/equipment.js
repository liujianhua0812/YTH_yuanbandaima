import request from './request'

/**
 * API 10.1
 * @returns {AxiosPromise}
 * @param tag
 * @param location
 */
export function getMasterData(tag, location) {
  return request({
    url: `/equipments/master`,
    method: 'get',
    params: {
      tag,
      location
    }
  })
}
