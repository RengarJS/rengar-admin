export {}

declare global {
  namespace Api {
    namespace Common {
      type EnableStatus = 0 | 1
      interface PageVO<T> {
        current: number
        size: number
        pages: number
        total: number
        records: T[]
      }
      interface PageDTO {
        current: number
        size: number
        [key: string]: any
      }
    }

    namespace Captcha {
      interface GenerateVO {
        captchaId: number
        image: string
      }
    }

    namespace Auth {
      interface LoginDTO {
        username: string
        password: string
        captchaId: number
        captchaCode: string
      }

      interface LoginVO {
        token: string
      }

      interface DetailVO {
        username: string
        id: number
        codes: string[]
      }

      interface PasswordDTO {
        oldPassword: string
        newPassword: string
      }
    }

    namespace Setting {
      interface Permission {
        id: number
        name: string
        path: string
        status: Common.EnableStatus
      }

      interface Menu {
        id: number
        parentId: number
        code: string
        name: string
        type: 1 | 2
        status: Common.EnableStatus
        sort: number
      }

      interface MenuTree extends Menu {
        children?: MenuTree[]
      }
      interface Button {
        id: number
        parentId: number
        code: string
        name: string
        status: Common.EnableStatus
        sort: number
      }

      interface Role {
        id: number
        status: Common.EnableStatus
        name: string
      }

      interface RoleConfigDTO {
        id: number
        menuIds: number[]
      }

      interface User {
        id: number
        username: string
        status: Common.EnableStatus
        roleIds: number[]
      }

      interface PasswordDTO {
        id: number
        newPassword: string
        confirmPassword: string
      }
    }
  }
}
