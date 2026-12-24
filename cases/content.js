// Text, screen crops and annotations from the two supplied frames.
const studies = {
  "activation": {
    "headings": [
      [
        "CASE STUDY  /  ONBOARDING",
        [
          "新用户激活设计",
          "New user activation"
        ]
      ],
      [
        "CONTEXT",
        [
          "项目背景",
          "Project background"
        ]
      ],
      [
        "PROBLEMS",
        [
          "旧版的三个问题",
          "Three problems with the original experience"
        ]
      ],
      [
        "DESIGN",
        [
          "新版设计方案",
          "The redesign"
        ]
      ],
      [
        "USER FLOW",
        [
          "新版用户 Onboarding 路径",
          "The new onboarding flow"
        ]
      ],
      [
        "IMPACT",
        [
          "上线后的激活成效",
          "Activation after launch"
        ]
      ],
      [
        "REFLECTIONS",
        [
          "设计复盘",
          "Reflections"
        ]
      ]
    ],
    "intro": [
      "首页展示进度和奖励，用户可以在开户后直接入金、到账后直接交易。\n注册到首笔交易的转化率从 3.35% 升至 4.02%。",
      "The home screen shows progress and rewards. Users can deposit as soon as they open an account and trade as soon as the funds arrive.\nRegistration-to-first-trade conversion rose from 3.35% to 4.02%."
    ],
    "facts": [
      [
        [
          "我的职责",
          "My role"
        ],
        [
          "用户体验设计",
          "UX design"
        ]
      ],
      [
        [
          "业务类型",
          "Business area"
        ],
        "Onboarding"
      ],
      [
        [
          "项目周期",
          "Project timeline"
        ],
        [
          "2026 年 8 月至 9 月",
          "Aug – Sep 2026"
        ]
      ],
      [
        [
          "项目成效",
          "Impact"
        ],
        [
          [
            "首笔交易转化率",
            "First-trade conversion"
          ],
          "up",
          "0.67"
        ]
      ]
    ],
    "slides": [
      "01-home",
      "02-all-steps",
      "03-reward"
    ],
    "context": [
      "我们把完成首笔交易视为新用户激活。改版前，注册到首笔交易的转化率为 3.35%。\n我按操作顺序梳理了从注册到首笔交易的完整流程，发现开户成功和首次入金到账后，用户都缺少明确的下一步引导。",
      "We consider a new user activated when they make their first trade. Before the redesign, 3.35% of registered users reached that point.\nI mapped every step from registration to the first trade. Two moments lacked a clear next step: when the account opened and when the first deposit arrived."
    ],
    "notes": [
      [
        "留在结果页\n开户或入金成功页都没有下一步激活入口。",
        "On the results screen\nNeither success screen showed users what to do next."
      ],
      [
        "中途离开后回到首页\n等待审核或到账时离开 App，回来后很难看出上次做到哪一步、该从哪里继续。",
        "Returning to the app\nUsers who left during a review or transfer struggled to see where to resume on the home screen."
      ]
    ],
    "problems": [
      [
        "01",
        [
          "看不到完整的激活进度",
          "No full view of progress"
        ],
        [
          "首页只显示「去开户」或「审核中」。用户知道当下的状态，却看不到已经完成了哪些步骤，离首笔交易还差几步。",
          "The home screen only said “Open account” or “Under review.” Users knew their status, but couldn’t see which steps they’d finished or how many were left before their first trade."
        ]
      ],
      [
        "02",
        [
          "首页没有提示入金和交易奖励",
          "Rewards were hard to find"
        ],
        [
          "首次入金和首笔交易都有奖励，但首页没有提示。用户完成操作后，要进入「优惠券」页面才能看到已获得的券。",
          "Both the first deposit and first trade earned rewards. The home screen mentioned neither. Users had to visit Vouchers after completing each action to see what they’d earned."
        ]
      ],
      [
        "03",
        [
          "结果页缺少下一步入口",
          "No next step after success"
        ],
        [
          "开户成功后，用户要退出结果页才能找到入金入口。等资金到账，还得离开订单详情，再去找交易入口。",
          "After opening an account, users had to leave the success screen to find where to deposit. Once the funds arrived, they had to leave Order Details to find where to trade."
        ]
      ]
    ],
    "solutions": [
      [
        [
          "01 看不到完整的激活进度",
          "01 No full view of progress"
        ],
        [
          "回到首页，从上次的进度继续",
          "Pick up where you left off on the home screen"
        ],
        [
          "首页突出当前任务和进度。点开「All steps」进入激活页，用户能看到全部四步，也能直接从未完成的那一步继续。",
          "The home screen highlights the current task and progress. Tapping “All steps” opens the activation page, where users can see all four steps and resume at the first unfinished one."
        ]
      ],
      [
        [
          "02 首页没有提示入金和交易奖励",
          "02 Rewards were hard to find"
        ],
        [
          "入金和交易前，先看到奖励",
          "Show rewards before users deposit or trade"
        ],
        [
          "首次入金前，首页把奖励和入金按钮放在一起。资金到账后，首页在余额下方提示首笔交易奖励，用户也能从弹窗直接去交易。",
          "Before the first deposit, the reward appears beside the deposit button. Once the funds arrive, the first-trade reward appears below the balance. Users can also go straight to the trading screen from the pop-up."
        ]
      ],
      [
        [
          "03 结果页缺少下一步入口",
          "03 No next step after success"
        ],
        [
          "开户后去入金，到账后去交易",
          "Go straight from opening an account to depositing, then to trading"
        ],
        [
          "开户成功页把入金设为主操作，按钮上方说明首次入金奖励。资金到账后，订单详情里会显示交易品种和交易按钮，用户无需返回首页。",
          "The account confirmation screen highlights Deposit and explains the first-deposit reward above the button. Once funds arrive, Order Details shows the instrument and a Trade button that opens the trading screen."
        ]
      ]
    ],
    "link": [
      "完整设计稿",
      "Full design file"
    ],
    "metrics": [
      [
        [
          "注册 → 首笔交易转化率",
          "Registration → First trade conversion"
        ],
        "0.67"
      ],
      [
        [
          "开户 → 首次入金",
          "Account → First deposit"
        ],
        "2.36"
      ],
      [
        [
          "首次入金 → 首笔交易",
          "First deposit → First trade"
        ],
        "2.17"
      ]
    ],
    "conversion": [
      "4.02%",
      [
        "注册 → 首笔交易转化率",
        "Registration → First trade conversion"
      ]
    ],
    "validation": [
      [
        "后续验证 · 用户会从结果页继续吗？",
        "Follow-up · Do users continue from the results screen?"
      ],
      [
        "整体漏斗看不出用户从哪个入口进入下一步。\n我为开户和入金成功页的两个按钮分别提出了点击埋点需求。",
        "The overall funnel couldn’t tell us which entry point people used.\nI requested separate click tracking for the two buttons on the account and deposit success screens."
      ],
      [
        "开户成功页",
        "Account opened"
      ],
      [
        "「入金」按钮点击率",
        "“Deposit” button click-through rate"
      ],
      [
        "入金成功页",
        "Deposit received"
      ],
      [
        "「交易」按钮点击率",
        "“Trade” button click-through rate"
      ]
    ],
    "reflections": [
      [
        [
          "用户不一定会回到首页",
          "Users may skip the home screen"
        ],
        [
          "用户从开户到交易，可能一次也不回首页。结果页让当场继续的人少找一次入口。首页保留进度，方便中途离开的人回来接着做。",
          "Users can get from account opening to trading without returning to the home screen. Direct actions save them a search. Saving progress on the home screen helps those who leave and come back."
        ]
      ],
      [
        [
          "少走一步，也可能错过奖励",
          "A shortcut can hide a reward"
        ],
        [
          "从开户成功页直接入金，用户就看不到首页的奖励提示。因此我在入金按钮上方也说明了奖励，让用户在做决定前看到它。",
          "Users who deposit straight from the success screen miss the reward prompt on the home screen. I repeated the offer above the deposit button so they’d see it before deciding."
        ]
      ],
      [
        [
          "哪项改动带来了提升？",
          "Which change made a difference?"
        ],
        [
          "进度、奖励和入口同时调整，仅看总转化率很难判断各自的作用。下次我会保持奖励条件不变，单独对比有无结果页入口时的入金和交易转化率。",
          "Progress, rewards and entry points changed together, so overall conversion can’t isolate their effects. Next time I’d hold rewards constant and compare deposit and trade conversion with and without the direct actions."
        ]
      ]
    ],
    "before": [
      {
        "screens": [
          {
            "img": "previous-35353.webp",
            "box": [
              0,
              0,
              132.333,
              286.891
            ]
          },
          {
            "img": "previous-35354.webp",
            "box": [
              148.332,
              0,
              132.333,
              286.891
            ]
          }
        ],
        "mark": [
          -15,
          29.744,
          310,
          66
        ],
        "arrow": null
      },
      {
        "screens": [
          {
            "img": "previous-35363.webp",
            "box": [
              0.0,
              0,
              132.333,
              286.891
            ]
          },
          {
            "img": "previous-35364.webp",
            "box": [
              148.332,
              0,
              132.333,
              286.891
            ]
          }
        ],
        "mark": [
          -14.668,
          27.744,
          310,
          46
        ],
        "arrow": null
      },
      {
        "screens": [
          {
            "img": "previous-35373.webp",
            "box": [
              0.0,
              0,
              132.333,
              286.891
            ]
          },
          {
            "img": "previous-35374.webp",
            "box": [
              148.332,
              0,
              132.333,
              286.891
            ]
          }
        ],
        "mark": [
          -14.332,
          236.744,
          310,
          66
        ],
        "arrow": null
      }
    ],
    "boards": [
      {
        "phones": [
          {
            "img": "step-35401.webp",
            "label": [
              "首页",
              "Home"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ],
            "tag": [
              "当前任务",
              "Current task"
            ],
            "placement": [
              -26,
              56.109,
              20,
              106
            ]
          },
          {
            "img": "step-35408.webp",
            "label": [
              "激活页",
              "Activation page"
            ],
            "crop": [
              4.043,
              3.031,
              191.919,
              415.657
            ],
            "tag": [
              "激活进度",
              "Progress"
            ],
            "placement": [
              -26,
              113.109,
              20,
              181
            ]
          }
        ],
        "links": [
          {
            "y": 62.109
          }
        ]
      },
      {
        "phones": [
          {
            "img": "step-35430.webp",
            "label": [
              "入金前",
              "Before deposit"
            ],
            "crop": [
              4.039,
              3.333,
              191.919,
              416.069
            ],
            "tag": [
              "奖励",
              "Reward"
            ],
            "placement": [
              -27,
              75.209,
              20,
              65
            ]
          },
          {
            "img": "step-35437.webp",
            "label": [
              "到账后",
              "Funds received"
            ],
            "crop": [
              4.043,
              3.034,
              191.919,
              415.657
            ],
            "tag": [
              "奖励",
              "Reward"
            ],
            "placement": [
              -26,
              98.439,
              20,
              42
            ]
          },
          {
            "img": "step-35444.webp",
            "label": [
              "弹窗提醒",
              "Reminder pop-up"
            ],
            "crop": [
              4.043,
              3.034,
              191.919,
              415.657
            ],
            "tag": [
              "次日仍未交易",
              "No trade the next day"
            ],
            "placement": [
              -25,
              196.439,
              20,
              225
            ]
          }
        ],
        "links": []
      },
      {
        "phones": [
          {
            "img": "step-35466.webp",
            "label": [
              "开户成功",
              "Account opened"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ],
            "tag": [
              "入金",
              "Deposit"
            ],
            "placement": [
              -26,
              316.034,
              20,
              60
            ]
          },
          {
            "img": "step-35473.webp",
            "label": [
              "入金到账",
              "Deposit received"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ],
            "tag": [
              "交易",
              "Trade"
            ],
            "placement": [
              -26,
              316.034,
              20,
              60
            ]
          }
        ],
        "links": []
      }
    ],
    "legend": [
      "注册完成 · 回到首页 · 引导卡片·去认证 · KYC · 成功页·去开户 · 开户 · 成功页·去入金 · FTD · 成功页·去交易 · FTT · 回到首页 · 继续未完成的步骤 · 新增激活页 · 查看全部步骤与奖励 · 原有 · 新增",
      "Registered · Home · Card · Verify ID · KYC · Open account · Account · Deposit · FTD · Trade · FTT · Home · Resume next step · Activation · All steps and rewards · Existing · New"
    ],
    "funnelLabel": [
      "新用户访问 · 注册 · 83,801 · 人 · 47.16% · 1.04% · 身份认证（KYC） · 39,521 · 人 · 92.60% · 0.02% · 开户 · 36,596 · 人 · 39.38% · 2.36% · FTD · 14,412 · 人 · 23.35% · 2.17% · FTT · 3,365 · 人 · 数据统计：10 月 26–11 月02 日",
      "New visitors · Registration · 83,801 · users · 47.16% · up 1.04 percentage points · Identity check (KYC) · 39,521 · users · 92.60% · up 0.02 percentage points · Account opened · 36,596 · users · 39.38% · up 2.36 percentage points · FTD · 14,412 · users · 23.35% · up 2.17 percentage points · FTT · 3,365 · users · Data: 26 Oct–2 Nov"
    ]
  },
  "deposit": {
    "headings": [
      [
        "CASE STUDY  /  PAYMENTS",
        [
          "入金体验优化",
          "Improving deposits"
        ]
      ],
      [
        "CONTEXT",
        [
          "项目背景",
          "Project background"
        ]
      ],
      [
        "PROBLEMS",
        [
          "旧版的三个问题",
          "Three problems with the original experience"
        ]
      ],
      [
        "DESIGN",
        [
          "新版设计方案",
          "The redesign"
        ]
      ],
      [
        "USER FLOW",
        [
          "改版前后用户路径对比",
          "The deposit flow before and after"
        ]
      ],
      [
        "IMPACT",
        [
          "项目成效",
          "Project impact"
        ]
      ],
      [
        "REFLECTIONS",
        [
          "设计复盘",
          "Reflections"
        ]
      ]
    ],
    "intro": [
      "再次入金时，用户可沿用上次的支付方式，付款后可查看到账进度。\n入金订单完成率从 76.80% 提升至 77.52%。",
      "Returning users can reuse their last payment method and track their deposit after paying.\nThe deposit completion rate rose from 76.80% to 77.52%."
    ],
    "facts": [
      [
        [
          "我的职责",
          "My role"
        ],
        [
          "用户体验设计",
          "UX design"
        ]
      ],
      [
        [
          "业务类型",
          "Business area"
        ],
        "Payments"
      ],
      [
        [
          "项目周期",
          "Project timeline"
        ],
        [
          "2026 年 4 月至 6 月",
          "Apr – Jun 2026"
        ]
      ],
      [
        [
          "项目成效",
          "Impact"
        ],
        [
          [
            "到账进度相关反馈占比",
            "Share of feedback on deposit status"
          ],
          "down",
          "8.43"
        ],
        [
          [
            "入金订单完成率",
            "Deposit completion rate"
          ],
          "up",
          "0.72"
        ]
      ]
    ],
    "slides": [
      "01-deposit-home",
      "02-select-method",
      "step-36592-full"
    ],
    "context": [
      "我搭建了 App 用户反馈看板，每周汇总后台数据。支付类反馈约占总量的 30%。我从中筛出入金相关的反馈，归纳出两类高频问题。",
      "I built a dashboard to review app feedback weekly. Around 30% of all feedback concerned payments. I filtered for deposits and found two recurring issues."
    ],
    "notes": [
      [
        [
          "付款前 · 选择支付方式",
          "Before payment · Choosing a method"
        ],
        [
          "经常有用户反映，以前能看到的某渠道选项消失了，想知道还有哪些方式可以即时入金。顺着这些反馈回看入金流程，我发现用户再次入金时要重选支付方式，用数字币入金时还得逐行辨认网络。",
          "Users often reported a missing payment option and asked what other methods offered instant deposits. Reviewing the flow, I found they had to reselect a method every time. For crypto, they also had to scan each row for the right network."
        ]
      ],
      [
        [
          "扣款后 · 等待到账",
          "After the debit · Waiting for funds"
        ],
        [
          "有用户收到银行扣款通知，交易账户却迟迟没有入账。也有人询问转账要等多久。",
          "Some users got a debit notification from their bank but saw no funds in their trading account. Others asked how long the transfer would take."
        ]
      ]
    ],
    "problems": [
      [
        "01",
        [
          "每次入金都要重选支付方式",
          "Reselecting a method every time"
        ],
        [
          "填完金额点「继续」，下一页才出现支付方式列表。即使用同一张银行卡再次入金，也要重新选一次。",
          "The list of payment methods appeared only after users entered an amount and tapped “Continue.” Even if they used the same bank card, they had to select it again."
        ]
      ],
      [
        "02",
        [
          "同一币种按网络分成多行",
          "One currency, multiple rows"
        ],
        [
          "同一个 USDT 在列表里出现了好几次。用户得逐行看清网络名称，才能选对。",
          "USDT appeared several times in the list. Users had to read the network name on each row to choose the right one."
        ]
      ],
      [
        "03",
        [
          "扣款后看不清到账进度",
          "Users couldn’t see their deposit status"
        ],
        [
          "页面只提示还剩多久可以付款。扣款后，用户依然看不出钱到了哪一步。",
          "The screen only showed the time left to pay. Once users had been charged, they still couldn’t tell how far their deposit had progressed."
        ]
      ]
    ],
    "solutions": [
      [
        [
          "01 每次入金都要重选支付方式",
          "01 Reselecting a method every time"
        ],
        [
          "再次入金时沿用上次的支付方式",
          "Reuse the last payment method"
        ],
        [
          "我把支付方式移到金额下方。首次入金时显示推荐方式。再次入金时，如果上次的方式仍可用，就默认选中。\n用户填好金额，点「继续」就能直接确认订单。\n只有想换一种方式时，才需要打开列表。",
          "I moved payment methods below the amount. For a first deposit, the app suggests a payment method. For repeat deposits, it preselects the last method if it’s still available.\nAfter entering an amount, they can tap “Continue” to confirm the order.\nThey only open the list to change methods."
        ]
      ],
      [
        [
          "02 同一币种按网络分成多行",
          "02 One currency, multiple rows"
        ],
        [
          "先选币种，再选网络",
          "Choose a currency, then a network"
        ],
        [
          "支付方式列表里每种数字币只保留一个入口，选中后再下钻到支持的转账网络。\n我把已选网络放在二维码下方，方便用户在复制地址前再核对一次。",
          "Each cryptocurrency now appears once. Selecting it reveals the supported transfer networks.\nI placed the selected network below the QR code so users can check it again before copying the address."
        ]
      ],
      [
        [
          "03 扣款后看不清到账进度",
          "03 Users couldn’t see their deposit status"
        ],
        [
          "让用户看清这笔钱正由谁处理",
          "Show who is handling the deposit"
        ],
        [
          "用户收到扣款通知时，交易账户的余额可能还没变。支付服务商确认付款后，平台还要核验并入账。我把这两段等待分开，分别显示处理方和预计用时。",
          "A bank debit alert can arrive before the trading balance changes. Once the payment provider confirms the payment, the platform still needs to verify and credit it. I split the wait into two stages, each showing who is handling the funds and how long it should take."
        ]
      ]
    ],
    "stages": [
      [
        [
          "提交入金申请",
          "Submitting deposit"
        ],
        [
          "正在向支付服务商提交请求",
          "Sending the request to the provider"
        ]
      ],
      [
        [
          "支付服务商处理中",
          "Provider processing"
        ],
        [
          "等待支付服务商确认付款",
          "Waiting for payment confirmation"
        ]
      ],
      [
        [
          "平台处理中",
          "Platform processing"
        ],
        [
          "付款已确认，平台正在核验入账",
          "Payment confirmed. Verifying the deposit"
        ]
      ],
      [
        [
          "入金成功",
          "Deposit successful"
        ],
        [
          "资金已转入交易账户",
          "Funds credited to the trading account"
        ]
      ]
    ],
    "link": [
      "完整设计稿",
      "Full design file"
    ],
    "metrics": [
      [
        [
          "渠道选择相关反馈占比",
          "Share of feedback on payment choice"
        ],
        "5.30",
        [
          "从 19.80% 降至 14.50%",
          "Down from 19.80% to 14.50%"
        ]
      ],
      [
        [
          "到账进度相关反馈占比",
          "Share of feedback on deposit status"
        ],
        "8.43",
        [
          "从 52.60% 降至 44.17%",
          "Down from 52.60% to 44.17%"
        ]
      ],
      [
        [
          "入金订单完成率",
          "Deposit completion rate"
        ],
        "0.72",
        [
          "从 76.80% 升至 77.52%",
          "Up from 76.80% to 77.52%"
        ]
      ]
    ],
    "reflections": [
      [
        [
          "先区分「找不到」和「用不了」",
          "Missing or unavailable?"
        ],
        [
          "设计支付入口时，我会和产品、研发确认可用条件，再分别设计可用和受限时的界面。能用的方便找到，受限时说明原因，给出替代选项。",
          "I check eligibility rules with product and engineering before designing both states. Available options should be easy to find. For restricted ones, I explain why and show alternatives."
        ]
      ],
      [
        [
          "为什么保留选网络这一步？",
          "Why keep network selection?"
        ],
        [
          "付款前能改的选项，可以沿用上次的选择。转账网络一旦选错，事后很难补救。这类选择要留给用户确认，并在操作前提供核对机会。",
          "A previous choice can be reused if it’s editable before payment. Sending funds on the wrong network is hard to undo. Users need to confirm it themselves and have a chance to check it before proceeding."
        ]
      ],
      [
        [
          "用三个问题检查进度页",
          "Three questions for a status screen"
        ],
        [
          "测试时，我会让用户看完进度页再回答三个问题。谁在处理？还要等多久？现在需要做什么？如果用户仍想重复付款，就要检查等待提示是否清楚。",
          "I ask users three questions after they’ve seen the screen. Who’s handling it? How long will it take? What do you need to do now? If they still want to pay again, I revisit the waiting message."
        ]
      ]
    ],
    "before": [
      {
        "screens": [
          {
            "img": "previous-36450.webp",
            "box": [
              0,
              0,
              132.333,
              286.891
            ]
          },
          {
            "img": "previous-36451.webp",
            "box": [
              148.332,
              0,
              132.333,
              286.891
            ]
          }
        ],
        "mark": null,
        "arrow": [
          89,
          173,
          57,
          0
        ]
      },
      {
        "screens": [
          {
            "img": "previous-36451.webp",
            "box": [
              0,
              0.0,
              132,
              286
            ]
          }
        ],
        "mark": [
          -16,
          194.853,
          164,
          100
        ],
        "arrow": null
      },
      {
        "screens": [
          {
            "img": "previous-36468.webp",
            "box": [
              0.0,
              0.0,
              132,
              286
            ]
          }
        ],
        "mark": [
          -16.664,
          33.109,
          164,
          73
        ],
        "arrow": null
      }
    ],
    "boards": [
      {
        "phones": [
          {
            "img": "deposit-amount.webp",
            "label": [
              "沿用上次的支付方式",
              "Reuse the previous method"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ],
            "tag": [
              "预填",
              "Prefilled"
            ],
            "placement": [
              -28,
              168.109,
              20,
              39
            ]
          },
          {
            "img": "step-36502.webp",
            "label": [
              "直接确认订单",
              "Confirm the order"
            ],
            "crop": [
              4.043,
              3.031,
              191.919,
              415.657
            ]
          }
        ],
        "links": [
          {
            "y": 248.853
          }
        ]
      },
      {
        "phones": [
          {
            "img": "02-select-method.webp",
            "label": [
              "在支付方式中选择 USDT",
              "Select USDT as the payment method"
            ],
            "crop": [
              4.039,
              3.333,
              191.919,
              416.069
            ]
          },
          {
            "img": "select-network.webp",
            "label": [
              "选择转账网络",
              "Select a transfer network"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ]
          },
          {
            "img": "step-36536.webp",
            "label": [
              "核对网络和入金地址",
              "Check the network and address"
            ],
            "crop": [
              4.043,
              3.032,
              191.919,
              415.657
            ],
            "tag": [
              "网络",
              "Network"
            ],
            "placement": [
              -27,
              163.954,
              20,
              50
            ]
          }
        ],
        "links": [
          {
            "y": 318.954
          },
          {
            "y": 232.954
          }
        ]
      },
      {
        "phones": [
          {
            "img": "step-36586.webp",
            "label": "",
            "x": 80,
            "crop": [
              4.043,
              3.033,
              191.919,
              415.657
            ],
            "tag": [
              "处理进度",
              "Progress"
            ],
            "placement": [
              -30,
              93.055,
              20,
              101
            ]
          },
          {
            "img": "step-36592.webp",
            "label": "",
            "x": 320,
            "crop": [
              4.043,
              3.033,
              191.919,
              415.657
            ]
          },
          {
            "img": "step-36598.webp",
            "label": "",
            "x": 560,
            "crop": [
              4.043,
              3.033,
              191.919,
              415.657
            ]
          },
          {
            "img": "step-36604.webp",
            "label": "",
            "x": 800,
            "crop": [
              4.043,
              3.033,
              191.919,
              415.657
            ],
            "tag": [
              "入金成功",
              "Success"
            ],
            "placement": [
              210,
              58.055,
              20,
              99
            ]
          }
        ],
        "links": []
      }
    ],
    "legend": [
      "发起入金 · 选择账户 · 输入金额 · 重选支付方式 · 沿用上次支付方式 · 确认订单 · 第三方支付 · 处理中 · 提交 · 渠道处理 · 平台入账 · 入金成功 · Before · After",
      "Deposit · Account · Amount · Reselect method · Reuse last method · Confirm · Pay via a provider · Pending · Send · Provider · Credit · Credited · Before · After"
    ]
  }
};
