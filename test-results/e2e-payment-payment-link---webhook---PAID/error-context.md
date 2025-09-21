# Page snapshot

```yaml
- generic [ref=e2]:
  - button "切换到浅色模式" [ref=e4] [cursor=pointer]:
    - img [ref=e5] [cursor=pointer]
  - main [ref=e8]:
    - generic [ref=e10]:
      - heading "登录" [level=1] [ref=e11]
      - generic [ref=e12]:
        - generic [ref=e13]:
          - generic [ref=e14]:
            - text: 邮箱地址
            - generic [ref=e15]: "*"
          - generic [ref=e16]:
            - textbox "邮箱地址" [active] [ref=e17]
            - group:
              - generic: 邮箱地址 *
        - generic [ref=e18]:
          - generic:
            - text: 密码
            - generic: "*"
          - generic [ref=e19]:
            - textbox "密码" [ref=e20]
            - group:
              - generic: 密码 *
        - button "登录" [ref=e21] [cursor=pointer]: 登录
        - separator [ref=e22]:
          - paragraph [ref=e24]: 或
        - link "还没有账户？立即注册" [ref=e26] [cursor=pointer]:
          - /url: /register
```