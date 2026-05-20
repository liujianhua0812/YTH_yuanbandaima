import request from './request'

//查看字典列表
export function getKVList(params) {
    return request({
        url: `/kv`,
        method: 'GET',
        params
    })
}

//查看字典取值
export function getKV(id) {
  return request({
    url: `/kv/${id}`,
    method: 'GET',
  })
}

// 新增字典
export function createKV(data) {
    return request({
        url: `/kv`,
        method: 'POST',
        data,
    })
}

// 修改字典
export function updateKV(id, data) {
    return request({
        url: `/kv/${id}`,
        method: 'PUT',
        data,
    })
}

// 删除字典
export function deleteKV(id) {
    return request({
      url: `/kv/${id}`,
      method: 'DELETE',
    })
}
