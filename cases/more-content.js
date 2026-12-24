'use strict';
// Detail copy is independent of the portfolio cards and their filters.
// Each pair is [Simplified Chinese, English]. Product UI inside screenshots stays as supplied.
const moreStudies = {
  "gold-position": {
    category: "TRADING",
    title: ["黄金永续合约仓位管理", "Managing gold perpetual positions"],
    intro: ["黄金永续合约支持高杠杆交易。行情波动时，用户需要结合持仓盈亏和强平风险，判断是否调整策略。\n本次设计聚焦持仓管理，让用户在查看持仓时就能调整杠杆、分批设置止盈止损或直接平仓。", "Gold perpetuals allow high leverage. In volatile markets, traders weigh P&L and liquidation risk before changing their strategy.\nI made it possible to adjust leverage, set multiple take-profit and stop-loss orders or close a position from the positions view."],
    chapters: [
      {
        title: ["风险信息前置\n与仓位管理", "Risk metrics and controls\non the position card"],
        body: ["相比 CFDs，黄金永续合约支持全仓与逐仓、持仓后调整杠杆及分批止盈止损。\n为帮助用户在调整策略前判断风险，我将风险指标前置到持仓卡片，并提供常用操作的快捷入口。同时，针对同一仓位可设置多笔止盈止损的场景，将当前委托按类型分组，方便集中管理。", "Gold perpetuals give traders more options than CFDs. They can choose cross or isolated margin, adjust leverage on an open position and set multiple take-profit and stop-loss orders.\nI put risk metrics and shortcuts on the position card so traders can assess risk before changing their strategy. I grouped open orders by type to make it easier to manage multiple orders on the same position."]
      },
      {
        title: ["分批止盈止损管理", "Managing partial take-profit and stop-loss orders"],
        body: ["分批平仓时，用户需要对照已有委托的触发价和数量，决定如何分配剩余仓位。\n首次设置部分仓位止盈止损时，弹窗直接显示表单，省去点击「添加」的步骤。已有委托时，弹窗优先显示列表，方便用户核对、追加或修改。", "To close a position in stages, traders check existing trigger prices and quantities before allocating the remaining position.\nFor the first partial take-profit or stop-loss order, the form opens directly, saving a tap on “Add”. If orders already exist, traders see the list first so they can review, add or edit orders."]
      },
      {
        title: ["其他交易流程", "Other trading flows"],
        rows: [["三种平仓方式", "Three ways to close a position"], ["仓位调整", "Adjusting a position"]]
      }
    ],
    screens: [
      ["CFDs 持仓", "CFD positions"],
      ["永续合约持仓", "Perpetual positions"],
      ["永续合约委托", "Perpetual orders"],
      ["持仓管理", "Manage positions"],
      ["首次设置", "First order"],
      ["委托列表", "Order list"],
      ["追加委托", "Add an order"],
      ["持仓管理", "Manage positions"],
      ["常规平仓", "Close a position"],
      ["单仓市价全平", "Close in full at market"],
      ["全部平仓", "Close all positions"],
      ["持仓管理", "Manage positions"],
      ["反手", "Reverse a position"],
      ["调整保证金", "Adjust margin"],
      ["调整杠杆", "Adjust leverage"]
    ]
  },
  funding: {
    category: "ASSETS & ACCOUNTS",
    title: ["资金账户新增法币", "Fiat in the Funding account"],
    intro: ["资金账户（Funding）原本只支持数字货币。新增法币后，我负责资产展示、出入金选币和账户间划转的设计。", "The Funding account originally supported only crypto. When we added fiat, I designed how users view their assets, choose currencies for deposits and withdrawals, and transfer funds between accounts."],
    chapters: [
      {
        title: ["资金账户支持法币资产", "Fiat balances in the Funding account"],
        body: ["新增法币后，我将法币和数字货币分开展示。用户可以添加常用法币，按币种查看余额、折算金额和资金流水。", "I separated fiat and crypto into two tabs. Users can add the fiat currencies they use most and see each currency’s balance, equivalent value and transaction history."]
      },
      {
        title: ["按资产类型选择入金币种", "Choosing a deposit currency by asset type"],
        body: ["法币和数字货币接入不同的入金系统。我用两个标签页区分入口，选币后进入对应流程。当地只支持一类资产时，直接列出可用币种。", "Fiat and crypto deposits use different systems. I separated them into tabs so that selecting a currency takes users straight to the right deposit flow. In regions that support only one asset type, users see the available currencies straight away."]
      },
      {
        title: ["出金与内转", "Withdrawals and internal transfers"],
        body: ["为方便用户比较各币种的可提金额，我将法币和数字货币合并展示，按折算后的可用余额从高到低排序。法币也可直接转入交易账户。", "To help users compare how much they can withdraw in each currency, I combined fiat and crypto in one list and sorted the available balances by their USD equivalent, highest first. Users can also transfer fiat directly to a trading account."]
      }
    ],
    screens: [
      ["资产总览", "Asset overview"],
      ["切换至Funding", "Switch to Funding"],
      ["查看币种明细", "Currency details"],
      ["选择资金账户", "Select the Funding account"],
      ["选择入金币种", "Select a deposit currency"],
      ["入金", "Deposit"],
      ["选择出金币种", "Select a withdrawal currency"],
      ["出金", "Withdraw"],
      ["内转", "Internal transfer"]
    ]
  },
  verification: {
    category: "ASSETS & ACCOUNTS",
    title: ["认证中心改版", "Verification centre redesign"],
    intro: ["各监管地区的认证要求不同，部分业务还需额外验证。原有的三级结构很难覆盖这些场景。", "Verification requirements vary by jurisdiction, and some services require extra checks. The previous three-level structure made it difficult to accommodate these differences."],
    chapters: [
      {
        title: ["按地区配置认证项", "Verification checks by region"],
        body: ["我将标准认证拆成独立的认证项，按各地区的监管要求灵活组合。除了个人资料、身份和地址，部分地区还要求用户完成视频认证或填写问卷。", "I broke standard verification into individual checks that can be combined to meet local requirements. In addition to personal details, identity and address checks, some regions require video verification or a questionnaire."]
      },
      {
        title: ["查看进度，继续认证", "Tracking progress and resuming verification"],
        body: ["用户可在顶部查看进度，点击按钮直接进入待完成的认证。下方列表显示审核状态，展开后可查看所需材料、可用功能和出入金限额。", "Users can check their progress at the top and go straight to the next outstanding check. The list below shows the review status of each item. Expanding an item reveals the documents required, features available and deposit and withdrawal limits."]
      },
      {
        title: ["按业务场景补充认证", "Extra checks for specific services"],
        body: ["部分业务需要额外认证。用户可以在当前页面查看所需的认证项和审核状态，按提示补交材料，无需返回认证中心逐项查找。", "Some services require additional verification. Users can see which checks are required, track their status and submit any missing documents on the same screen, without having to look up each item in the verification centre."]
      }
    ],
    screens: [
      ["旧版 · 按等级展示", "Previous · By level"],
      ["新版 · 按认证项展示", "New · By check"],
      ["认证进度", "Verification progress"],
      ["未开始", "Not started"],
      ["进行中", "In progress"],
      ["已完成", "Completed"],
      ["选择出金方式", "Select a withdrawal method"],
      ["身份认证审核中", "Identity check under review"],
      ["身份认证未通过", "Identity check rejected"],
      ["个人中心", "Profile"],
      ["未认证", "Unverified"],
      ["进行中", "In progress"],
      ["已完成", "Completed"],
      ["标准认证 · 收起", "Standard · Collapsed"],
      ["标准认证 · 展开", "Standard · Expanded"],
      ["高级认证未通过", "Plus verification rejected"],
      ["高级认证 · 展开", "Plus · Expanded"]
    ],
    groups: [
      {
        title: ["标准认证", "Standard verification"],
        screens: [10, 11, 12, 13]
      },
      {
        title: ["查看详情", "View details"],
        screens: [14, 15, 16, 17]
      }
    ]
  },
  perpetual: {
    category: 'TRADING',
    title: ['黄金永续合约账户', 'Gold perpetuals account'],
    intro: [
      '平台在原有 CFD 业务基础上推出黄金永续合约，以吸引更多进阶交易用户。我根据账户状态，在交易页动态提供开户、入金或划转引导，承接用户的交易意愿，减少首次交易前的流程中断。',
      'The platform introduced gold perpetuals to attract more experienced traders. I tailored the prompts on the trading screen to each user’s account status. When users were ready to trade, they could open an account, make a deposit or transfer funds with fewer interruptions before their first trade.'
    ],
    flows: [
      {
        title: ['开户', 'Opening an account'],
        body: [
          '从黄金永续合约交易页进入时，开户页默认选中永续合约（Perp）。从账户管理页进入时，用户自行选择交易平台。\n两条路径共用一张开户确认页。每人限开一个永续合约账户，开通后，开户页不再显示 Perp 选项。',
          'When users start from the gold perpetuals trading screen, Perp is preselected. When they start from account management, they choose a trading platform.\nBoth routes lead to the same confirmation screen. Each user can open only one perpetuals account. Once it is open, Perp disappears from the list of options.'
        ]
      },
      {
        title: ['入金与划转', 'Deposits and transfers'],
        body: [
          '新账户余额为零时，用户可以在交易页直接入金，也可以从其他账户划转资金。两种方式均默认转入当前永续合约账户。\n从资金页入金时，先选择永续合约账户，再填写金额。',
          'When a new account has a zero balance, users can deposit funds directly from the trading screen or transfer funds from another account. Both options default to the current perpetuals account.\nFrom the Funds screen, users select their perpetuals account before entering the deposit amount.'
        ]
      }
    ]
  },
  accounts: {
    category: 'ASSETS & ACCOUNTS',
    title: ['交易账户管理与切换', 'Managing and switching trading accounts'],
    intro: [
      '我将账户管理与切换拆分，让用户在交易页直接切换账户，减少对交易过程的打断。同时，我统一了交易、充值、提现和划转中的账户选择方式，降低跨场景操作的学习成本。',
      'I separated account switching from account management so users could switch accounts directly on the trading screen with fewer interruptions. I also made account selection consistent across trading, deposits, withdrawals and transfers, so users only had to learn it once.'
    ],
    issues: [
      {
        title: ['01 核心操作不突出', '01 Key actions were hard to find'],
        body: ['账户切换、详情查看、昵称修改等操作集中在同一张卡片上，功能主次不清。', 'Switching accounts, viewing details and editing nicknames all shared one card, with no clear priority among actions.']
      },
      {
        title: ['02 跨场景操作不一致', '02 Inconsistent account selection'],
        body: ['同样是选择账户，交易与充提划场景采用了不同的交互方式。', 'Selecting an account worked differently in trading than it did for deposits, withdrawals and transfers.']
      }
    ],
    solutions: [
      {
        title: ['独立账户管理功能', 'A dedicated place to manage accounts'],
        body: ['将查看账户详情、重置密码等管理操作集中到个人中心。用户在交易页即可切换账户，无需进入管理页。', 'I moved account details, password resets and other management tasks to Profile. Users can switch accounts on the trading screen without opening account management.']
      },
      {
        title: ['统一跨场景的账户选择体验', 'One way to choose an account'],
        body: ['交易与充提划统一通过底部弹窗选择账户，沿用相同的信息层级与交互规则。交易场景额外标明当前账户，方便用户判断是否需要切换。', 'Trading, deposits, withdrawals and transfers now use a bottom sheet with the same information hierarchy and interactions. In trading, the current account is marked so users can tell whether they need to switch.']
      }
    ],
    screens: [
      ['交易', 'Trading'], ['账户管理', 'Account management'], ['展开详情', 'Expanded details'], ['充提划选账户', 'Account selection for deposits, withdrawals and transfers'],
      ['个人中心', 'Profile'], ['交易账户', 'Trading accounts'], ['账户详情', 'Account details'],
      ['交易切账户', 'Switching accounts in trading'], ['充提划选账户', 'Account selection for deposits, withdrawals and transfers']
    ]
  },
  thinkbit: {
    category: 'TRADING',
    title: ['ThinkBit 交易系统', 'ThinkBit trading platform'],
    intro: [
      '在 ThinkBit，我参与了移动端与 PC 端的现货交易、C2C 交易及资产管理设计。围绕交易决策、执行与结果反馈，梳理复杂的交易规则与信息层级，提升用户的交易决策与操作效率，增强用户对交易过程的掌控感。',
      'At ThinkBit, I helped design spot trading, C2C trading and asset management on mobile and desktop. I organised complex trading rules and information around how people make decisions, place trades and review results. This helped users decide and act more efficiently, with greater control over the process.'
    ]
  },
  'design-system': {
    category: 'DESIGN PRACTICE',
    title: ['设计系统共建', 'Building a shared design system'],
    intro: [
      '项目背景：为提升多品牌产品的设计一致性和协作效率，团队搭建了统一的设计系统，支持不同品牌及业务场景下的组件复用与扩展。\n个人职责：作为产品设计师，我参与了设计系统的搭建与持续迭代，负责部分组件的场景梳理、方案设计、组件搭建及应用验证。',
      'Our team built a shared design system to improve consistency and collaboration across brands. Teams could reuse components and adapt them to different products.\nAs a product designer, I helped build and refine the system. For the components I owned, I mapped use cases, designed and built the components, and tested them in real screens.'
    ],
    screens: [
      ['第三方内容免责声明','Third-party content disclaimer'],
      ['出金超限提示','Withdrawal limit exceeded'],
      ['申请审核中','Application under review'],
      ['申请 V-Card','Apply for a V-Card'],
      ['模拟账户到期','Expired demo account'],
      ['办卡申请审核中','Card application under review'],
      ['修改密码后的提现限制','Withdrawal restriction after a password change'],
      ['更换手机号后的提现限制，说明','Phone number change and withdrawal limits, notice'],
      ['更换手机号后的提现限制，警告','Phone number change and withdrawal limits, warning'],
      ['开启应用通知','Enable app notifications'],
      ['验证地址','Verify your address'],
      ['入金选链','Selecting a deposit network'],
      ['交易账户异常','Trading account error'],
      ['出金账户审核','Withdrawal account under review'],
      ['资讯页','News']
    ],
    link: ['全部设计稿','All designs']
  },
  withdrawal: {
    category: 'ASSETS & ACCOUNTS',
    title: ['出金体验优化', 'Improving withdrawals'],
    intro: [
      '为满足反洗钱要求，平台实行「同进同出」政策，一笔出金可能按入金来源拆分至多个渠道。我在用户输入金额时展示分配结果，并为可自选的部分预填渠道，让用户能够预判资金去向，降低复杂出金规则带来的决策成本。',
      'The platform’s anti-money laundering policy may require part or all of a withdrawal to go back to the original funding source. A single withdrawal can therefore be split across multiple methods. I showed the breakdown as users entered an amount and preselected a method for the portion they could direct themselves. This made it easier to see where the money would go and decide what to do.'
    ],
    issues: [
      {
        title: ['01 资金去向反馈滞后', '01 The breakdown came too late'],
        body: ['用户输入金额后，要到下一页才能看清哪部分退回原卡，哪部分可自选渠道。', 'Only on the next screen could users see how much would go back to their card and how much they could send elsewhere.']
      },
      {
        title: ['02 常用渠道也要重复选择', '02 Repeated method selection'],
        body: ['即使上次已经选过 USDT，这次仍要打开渠道列表，重新查找并选择。', 'Even if users had chosen USDT last time, they had to reopen the list, find it and select it again.']
      }
    ],
    solutions: [
      {
        title: ['输入金额，即可查看资金去向', 'See the breakdown as you type'],
        body: ['用户修改金额时，出金页实时更新分配结果。出金金额从 300 改为 400 USD 后，原来的 300 USD 退回原卡，另外 100 USD 可自选渠道。', 'The withdrawal screen updates the breakdown as the amount changes. If a user raises the amount from 300 to 400 USD, the original 300 USD goes back to the card. The user can choose a method for the remaining 100 USD.']
      },
      {
        title: ['预填出金渠道，按需更换', 'A preselected method users can change'],
        body: ['对于可自选的部分，系统预填上次使用的渠道或推荐渠道。沿用当前渠道时，点击「继续」即可填写收款信息。需要更换时，再点开渠道列表。', 'For the portion users can direct themselves, the system preselects their last method or a recommended one. They can tap Continue to enter recipient details and only need to open the list if they want to change methods.']
      }
    ],
    screens: [
      ['输入出金金额', 'Enter withdrawal amount'], ['查看分配', 'View breakdown'], ['手动选择出金渠道', 'Select a method manually'],
      ['全部原路退回', 'Full amount returned to the original method'], ['部分原路退回', 'Part returned to the original method'],
      ['自选出金', 'Choose where to withdraw'], ['选择渠道', 'Select method'], ['填写收款信息', 'Enter recipient details']
    ],
    flowTitle: ['改版前后用户路径对比', 'Withdrawal flow before and after'],
    link: ['完整设计稿', 'Full design file']
  },
  xme: {
    category: 'ASSETS & ACCOUNTS',
    title: ['X.me Web3 钱包', 'X.me Web3 wallet'],
    intro: [
      'X.me 探索建立自身的数字资产体系，承接社区任务奖励与内容收益。我主导了 Web3 钱包从 0 到 1 的产品设计，将多链资产管理、收发与兑换整合到统一的钱包体验中，降低社区用户管理和使用数字资产的门槛。',
      'X.me explored building its own digital asset system for community task rewards and content earnings. I led the design of the Web3 wallet from the ground up, bringing multi-chain asset management, transfers and swaps together so community members could manage, send, receive and exchange digital assets more easily.'
    ]
  },
  insights: {
    category: 'DESIGN PRACTICE',
    title: ['用户反馈分析看板', 'User feedback dashboard'],
    intro: [
      '我借助 AI 独立搭建了分析看板，每周汇总在线客服反馈。看板按业务线和问题类型归类，通过关键词匹配识别高频问题。这些分析为产品决策提供依据，帮助团队主动发现体验问题，明确优化方向和优先级。',
      'I built the analytics dashboard independently with the help of AI. It brings together weekly feedback from live chat support, groups it by product area and issue type, and uses keyword matching to identify recurring problems. The analysis informs product decisions and helps the team spot issues early and prioritise improvements.'
    ],
    views: [['核心概览','Overview'],['业务线归类','Product areas'],['原始反馈','Feedback'],['高频问题','Recurring issues']]
  },
  haohaozhu: {
    category: 'DESIGN PRACTICE',
    title: ['好好住视觉设计', 'Haohaozhu visual design'],
    intro: [
      '在好好住，我负责 App 多个一级页面及核心功能的产品设计，以及 S 级运营活动的视觉创意与交互设计。',
      'At Haohaozhu, I designed several top-level screens and core features of the app. I also led the visual concepts and interaction design for major S-tier campaigns.'
    ]
  }
};
