import request from './request'

export function getDiagrams(params) {
  return request({
    url: `/pid`,
    method: 'get',
    params
  })
}

export function getDiagram(diagramName) {
  return request({
    url: `/pid/${diagramName}`,
    method: 'get',
  })
}

export function uploadPID(data) {
  let formData = new FormData();
  for(let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/pid`,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function removeDiagram(diagramId) {
  return request({
    url: `/pid/${diagramId}`,
    method: 'DELETE'
  })
}
