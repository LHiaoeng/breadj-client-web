import request, { ApiResponse } from '@/utils/request'

export interface DictItem {
    id?: number
    value?: string
    name?: string
    status?: number
    attributes?: object
}

export interface Dict {
    dictCode?: string
    valueType?: number
    hashCode?: string
    dictItems?: DictItem[]
}

export interface DictListRequest {
    dictCodes?: string[]
}

export async function getDictList(req: DictListRequest): Promise<ApiResponse<Dict[]>> {
    const params = new URLSearchParams()

    if (req.dictCodes) {
        req.dictCodes.forEach((code) => params.append('dictCodes', code))
    }

    return request.get(`/dict/data?${params.toString()}`)
}
