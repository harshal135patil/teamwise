import { useEffect } from 'react'
import { queries } from '../../../api'

const Dashboard = () => {
  const { data, refetch } = queries.useGetDashboard()
  useEffect(() => {
    refetch()
  }, [])
  return (
    <div className="dashboardadmin">
      <div className="row">
        <div className="col-3">
          <div className="row">
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-1.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="230">
                          230
                        </span>
                      </h4>
                      <span className="f-light">Total Members</span>
                    </div>
                  </div>
                  <div className="font-success increasing f-w-500">
                    <svg className="common-svg-hw increase">
                      <use href="../assets/svg/dashboard-common.svg#increase"> </use>
                    </svg>
                    <span className="txt-success">+ 24.14%</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-2.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="230">
                          23
                        </span>
                      </h4>
                      <span className="f-light">New This Week</span>
                    </div>
                  </div>
                  <div className="font-success increasing f-w-500">
                    <svg className="common-svg-hw increase">
                      <use href="../assets/svg/dashboard-common.svg#increase"> </use>
                    </svg>
                    <span className="txt-success">+ 15.14%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-3">
          <div className="row">
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-3.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="105">
                          105
                        </span>
                      </h4>
                      <span className="f-light">Total Channel</span>
                    </div>
                  </div>
                  <div className="font-success decreasing f-w-500">
                    <svg className="common-svg-hw decrease">
                      <use href="../assets/svg/dashboard-common.svg#decrease"> </use>
                    </svg>
                    <span className="txt-danger">- 12.14%</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-4.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="230">
                          2,651
                        </span>
                      </h4>
                      <span className="f-light">File Shared</span>
                    </div>
                  </div>
                  <div className="font-success increasing f-w-500">
                    <svg className="common-svg-hw increase">
                      <use href="../assets/svg/dashboard-common.svg#increase"> </use>
                    </svg>
                    <span className="txt-success">+ 24.14%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-3">
          <div className="row">
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-5.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="105">
                          234
                        </span>
                      </h4>
                      <span className="f-light">Total Online Users</span>
                    </div>
                  </div>
                  <div className="font-success increasing f-w-500">
                    <svg className="common-svg-hw increase">
                      <use href="../assets/svg/dashboard-common.svg#increase"> </use>
                    </svg>
                    <span className="txt-danger">+ 32.14%</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card widget">
                <div className="card-body">
                  <div className="widget-content">
                    <div className="widget-round secondary">
                      <img src="../assets/svg/widget-6.svg" alt="" />
                    </div>
                    <div>
                      <h4>
                        <span className="counter" data-target="230">
                          6,358
                        </span>
                      </h4>
                      <span className="f-light">Total Chats</span>
                    </div>
                  </div>
                  <div className="font-success decreasing f-w-500">
                    <svg className="common-svg-hw decrease">
                      <use href="../assets/svg/dashboard-common.svg#decrease"> </use>
                    </svg>
                    <span className="txt-success">- 15.10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-3">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
        <div className="col-6">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
        <div className="col-6">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
        <div className="col-4">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
        <div className="col-4">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
        <div className="col-4">
          <div className="card">
            <div className="card-body"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
