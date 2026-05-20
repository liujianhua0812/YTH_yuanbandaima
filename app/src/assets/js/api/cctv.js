import request from './request'

//查看CCTV列表
export function getCCTVList(params) {
    return request({
        url: `/cctv`,
        method: 'GET',
        params
    })
}

//查看CCTV流
export function getCCTV(id) {
  return request({
    url: `/cctv/${id}`,
    method: 'GET',
  })
}

// 新增CCTV
export function createCCTV(data) {
    return request({
        url: `/cctv`,
        method: 'POST',
        data,
    })
}

// 修改CCTV
export function updateCCTV(id, data) {
    return request({
        url: `/cctv/${id}`,
        method: 'PUT',
        data,
    })
}

// 删除CCTV
export function deleteCCTV(id) {
    return request({
      url: `/cctv/${id}`,
      method: 'DELETE',
    })
}
