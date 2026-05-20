import request from './request'

export function getRoutes(params) {
  return request({
    url: `/roaming`,
    method: 'get',
    params
  })
}

export function getRoute(routeId) {
  return request({
    url: `/roaming/${routeId}`,
    method: 'get'
  })
}

export function uploadRoute(data) {
  let formData = new FormData();
  for (let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/roaming`,
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function editRole(roleId) {
  return request({
    url: `/role/${roleId}`,
    method: 'put'
  })
}
export function removeRoute(roleId) {
  return request({
    url: `/roaming/${roleId}`,
    method: 'delete'
  })
}
//新增飞行路径文件
export function addRoute(formdata) {
  // console.log(formdata.get("routeId"), "formdata")
  return request({
    url: `/roaming`,
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formdata,
  })
}
//更新飞行路径文件
export function updateRoute(routeId, formData) {
  // console.log(formdata.get("routeId"), "formdata")
  return request({
    url: `/roaming/${routeId}`,
    method: 'put',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData,
  })
}
//获取飞行路径详情（原始文件）
export function getRouteFile(params) {
  return request({
    url: `/roaming/${params.routeId} / raw`,
    method: 'get',
    data: params,
  })
}
